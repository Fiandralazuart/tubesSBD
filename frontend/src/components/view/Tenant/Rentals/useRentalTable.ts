"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import useQueryParams from "@/src/components/hooks/useQueryParams";
import sewaServices from "@/src/services/sewa.service";
import { ISewa, Rental, rentalCode } from "@/src/types/sewa";

const useRentalTable = () => {
	const { page, limit, search, updateQuery } = useQueryParams();

	const [cancelTarget, setCancelTarget] = useState<Rental | null>(null);

	const getData = async () => {
		const result = await sewaServices.getAllSewa({
			page,
			limit,
			search,
		});

		const response = result.data.data;

		const dataRental: Rental[] = response.data.map((sewa: ISewa) => ({
			id: String(sewa.id_sewa),
			code: rentalCode(sewa.id_sewa),
			propertyId: String(sewa.id_rumah),
			propertyName: sewa.nama_properti ?? "-",
			city: sewa.kota ?? "-",
			tenantName: sewa.nama_penyewa ?? "-",
			startDate: sewa.tanggal_mulai,
			endDate: sewa.tanggal_selesai,
			nights: Number(sewa.jumlah_malam),
			total: Number(sewa.total_harga),
			status: sewa.status_sewa,
			refundStatus: sewa.status_pengembalian,
			refundAmount: Number(sewa.jumlah_pengembalian),
			cancelReason: sewa.alasan_pembatalan,
			createdAt: sewa.dibuat_pada,
		}));

		return {
			data: dataRental,
			meta: response.meta,
		};
	};

	const {
		data,
		isLoading: isLoadingRental,
		isError: isErrorRental,
		refetch: refetchRental,
	} = useQuery({
		queryKey: ["rental", page, limit, search],
		queryFn: getData,
	});

	return {
		dataRental: data?.data ?? [],
		meta: data?.meta,
		limit,
		search,
		updateQuery,
		isLoadingRental,
		isErrorRental,
		refetchRental,

		cancelTarget,
		openCancel: (rental: Rental) => setCancelTarget(rental),
		closeCancel: () => setCancelTarget(null),
	};
};

export default useRentalTable;
