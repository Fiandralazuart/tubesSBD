"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import sewaServices from "@/src/services/sewa.service";
import { getErrorMessage } from "@/src/lib/error";
import { ISewa } from "@/src/types/sewa";
import useQueryParams from "@/src/components/hooks/useQueryParams";

export type AdminRental = ISewa & { id: string };

const useAdminRentals = () => {
	const queryClient = useQueryClient();
	const { page, limit, search, updateQuery } = useQueryParams();
	const query = useQuery({
		queryKey: ["admin", "rentals", page, limit, search],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({ page, limit, search });
			const response = result.data.data;

			return {
				data: (response.data ?? []).map((rental: ISewa) => ({
					...rental,
					id: String(rental.id_sewa),
				})) as AdminRental[],
				meta: response.meta,
			};
		},
	});

	const remove = useMutation({
		mutationFn: (id: string) => sewaServices.deleteSewa(id),
		onSuccess: () => {
			toast.success("Rental deleted");
			queryClient.invalidateQueries({ queryKey: ["admin", "rentals"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to delete rental")),
	});

	return {
		rentals: query.data?.data ?? [],
		meta: query.data?.meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		remove,
	};
};

export default useAdminRentals;
