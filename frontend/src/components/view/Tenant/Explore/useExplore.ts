"use client";

import { useQuery } from "@tanstack/react-query";

import useQueryParams from "@/src/components/hooks/useQueryParams";
import rumahServices from "@/src/services/rumah.service";
import { IRumah, Property } from "@/src/types/rumah";
import { EXPLORE_PAGE_SIZE } from "./Explore.constant";

const useExplore = () => {
	const { page, search, updateQuery } = useQueryParams();

	const getData = async () => {
		const result = await rumahServices.getAllRumah({
			page,
			limit: EXPLORE_PAGE_SIZE,
			search,
		});

		const response = result.data.data;

		const dataProperty: Property[] = response.data.map((rumah: IRumah) => ({
			id: String(rumah.id_rumah),
			name: rumah.nama_properti,
			city: rumah.kota,
			address: rumah.alamat,
			pricePerNight: Number(rumah.harga_per_malam),
			type: rumah.tipe,
			createdAt: rumah.dibuat_pada,
		}));

		return {
			data: dataProperty,
			meta: response.meta,
		};
	};

	const {
		data,
		isLoading: isLoadingProperty,
		isError: isErrorProperty,
		refetch: refetchProperty,
	} = useQuery({
		queryKey: ["property", page, search],
		queryFn: getData,
	});

	return {
		dataProperty: data?.data ?? [],
		meta: data?.meta,
		search,
		updateQuery,
		isLoadingProperty,
		isErrorProperty,
		refetchProperty,
	};
};

export default useExplore;
