"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";

import useQueryParams from "@/src/components/hooks/useQueryParams";
import sewaServices from "@/src/services/sewa.service";
import { Meta } from "@/src/types/rumah";
import { ISewa, Rental } from "@/src/types/sewa";
import { toRental } from "../owner.utils";
import { RentalAction } from "./Rentals.constant";

const useRentals = () => {
	const { page, limit, search, updateQuery } = useQueryParams();

	const [target, setTarget] = useState<{
		rental: Rental;
		action: RentalAction;
	} | null>(null);

	const { data, isLoading, isError, refetch } = useQuery({
		queryKey: ["owner", "rentals", page, limit, search],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({ page, limit, search });
			const response = result.data.data;

			return {
				data: (response.data as ISewa[]).map(toRental),
				meta: response.meta as Meta,
			};
		},
	});

	return {
		dataRental: data?.data ?? [],
		meta: data?.meta,
		limit,
		search,
		updateQuery,
		isLoading,
		isError,
		refetch,
		target,
		openAction: (rental: Rental, action: RentalAction) =>
			setTarget({ rental, action }),
		closeAction: () => setTarget(null),
	};
};

export default useRentals;
