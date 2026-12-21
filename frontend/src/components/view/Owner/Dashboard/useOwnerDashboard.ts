"use client";

import { useQuery } from "@tanstack/react-query";
import rumahServices from "@/src/services/rumah.service";
import sewaServices from "@/src/services/sewa.service";
import { IRumah } from "@/src/types/rumah";
import { ISewa } from "@/src/types/sewa";

const useOwnerDashboard = () => {
	const properties = useQuery({
		queryKey: ["owner", "properties", "dashboard"],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as IRumah[];
		},
	});

	const rentals = useQuery({
		queryKey: ["owner", "rentals", "dashboard"],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as ISewa[];
		},
	});

	const rentalData = rentals.data ?? [];

	return {
		propertyCount: properties.data?.length ?? 0,
		pendingCount: rentalData.filter((r) => r.status_sewa === "MENUNGGU").length,
		activeCount: rentalData.filter((r) =>
			["DISETUJUI", "BERLANGSUNG"].includes(r.status_sewa),
		).length,
		isLoading: properties.isLoading || rentals.isLoading,
	};
};

export default useOwnerDashboard;
