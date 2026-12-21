"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import rumahServices from "@/src/services/rumah.service";
import sewaServices from "@/src/services/sewa.service";
import { IRumah, Meta, Params } from "@/src/types/rumah";
import { ISewa } from "@/src/types/sewa";
import { toProperty, toRental } from "../owner.utils";
import { PENDING_PAGE_SIZE } from "./Dashboard.constant";

const PAGE_SIZE = 100; // batas maksimum limit di backend

// Backend belum punya endpoint statistik, jadi semua halaman data diambil
const fetchAll = async <T>(
	request: (params: Params) => Promise<{
		data: { data: { data: T[]; meta: Meta } };
	}>,
) => {
	const items: T[] = [];
	let page = 1;
	let totalPage = 1;

	do {
		const result = await request({ page, limit: PAGE_SIZE });
		const response = result.data.data;

		items.push(...response.data);
		totalPage = response.meta.totalPage;
		page += 1;
	} while (page <= totalPage);

	return items;
};

const useDashboard = () => {
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);

	const propertyQuery = useQuery({
		queryKey: ["owner", "dashboard", "property"],
		queryFn: async () =>
			(await fetchAll<IRumah>(rumahServices.getAllRumah)).map(toProperty),
	});

	const rentalQuery = useQuery({
		queryKey: ["owner", "dashboard", "rental"],
		queryFn: async () =>
			(await fetchAll<ISewa>(sewaServices.getAllSewa)).map(toRental),
	});

	const properties = propertyQuery.data ?? [];
	const rentals = rentalQuery.data ?? [];
	const pending = rentals.filter((rental) => rental.status === "MENUNGGU");

	// Pencarian dan halaman tabel diproses di client karena datanya sudah lengkap
	const keyword = search.trim().toLowerCase();
	const matches = pending.filter((rental) =>
		`${rental.tenantName} ${rental.propertyName} ${rental.city}`
			.toLowerCase()
			.includes(keyword),
	);
	const totalPage = Math.max(1, Math.ceil(matches.length / PENDING_PAGE_SIZE));
	const currentPage = Math.min(page, totalPage);

	return {
		stats: {
			totalProperties: properties.length,
			publishedProperties: properties.filter((item) => item.isPublished).length,
			pendingRequests: pending.length,
			activeRentals: rentals.filter(
				(rental) =>
					rental.status === "DISETUJUI" || rental.status === "BERLANGSUNG",
			).length,
			completedRevenue: rentals
				.filter((rental) => rental.status === "SELESAI")
				.reduce((sum, rental) => sum + rental.total, 0),
		},
		pendingTable: {
			data: matches.slice(
				(currentPage - 1) * PENDING_PAGE_SIZE,
				currentPage * PENDING_PAGE_SIZE,
			),
			totalData: matches.length,
			page: currentPage,
			totalPage,
			search,
			onSearch: (value: string) => {
				setSearch(value);
				setPage(1);
			},
			onPageChange: setPage,
		},
		isLoadingProperty: propertyQuery.isLoading,
		isLoadingRental: rentalQuery.isLoading,
		isErrorProperty: propertyQuery.isError,
		isErrorRental: rentalQuery.isError,
		refetchProperty: propertyQuery.refetch,
		refetchRental: rentalQuery.refetch,
	};
};

export default useDashboard;
