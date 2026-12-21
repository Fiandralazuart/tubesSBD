"use client";

import { useQuery } from "@tanstack/react-query";

import rumahServices from "@/src/services/rumah.service";
import sewaServices from "@/src/services/sewa.service";
import { IRumah, Property } from "@/src/types/rumah";
import { ISewa } from "@/src/types/sewa";

const RECOMMENDED_COUNT = 3;
const RENTAL_LIMIT = 100; // batas maksimum limit di backend

const useDashboard = () => {
	const getProperty = async () => {
		const result = await rumahServices.getAllRumah({
			page: 1,
			limit: RECOMMENDED_COUNT,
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

	const getRental = async () => {
		const result = await sewaServices.getAllSewa({
			page: 1,
			limit: RENTAL_LIMIT,
		});

		const response = result.data.data;

		return response.data as ISewa[];
	};

	const {
		data: property,
		isLoading: isLoadingProperty,
		isError: isErrorProperty,
		refetch: refetchProperty,
	} = useQuery({
		queryKey: ["property", "dashboard"],
		queryFn: getProperty,
	});

	const { data: dataRental = [], isLoading: isLoadingRental } = useQuery({
		queryKey: ["rental", "dashboard"],
		queryFn: getRental,
	});

	const dataProperty = property?.data ?? [];

	return {
		featuredProperty: dataProperty[0],
		recommended: dataProperty,
		stats: {
			availableProperties: property?.meta?.totalData ?? 0,
			activeRentals: dataRental.filter(
				(rental) =>
					rental.status_sewa === "DISETUJUI" ||
					rental.status_sewa === "BERLANGSUNG",
			).length,
			pendingRequests: dataRental.filter(
				(rental) => rental.status_sewa === "MENUNGGU",
			).length,
		},
		isLoadingProperty,
		isLoadingRental,
		isErrorProperty,
		refetchProperty,
	};
};

export default useDashboard;
