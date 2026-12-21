"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import sewaServices from "@/src/services/sewa.service";
import { getErrorMessage } from "@/src/lib/error";
import { ISewa } from "@/src/types/sewa";

const useAdminRentals = () => {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["admin", "rentals"],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as ISewa[];
		},
	});

	const remove = useMutation({
		mutationFn: (id: string) => sewaServices.deleteSewa(id),
		onSuccess: () => {
			toast.success("Sewa dihapus");
			queryClient.invalidateQueries({ queryKey: ["admin", "rentals"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal menghapus sewa")),
	});

	return {
		rentals: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		remove,
	};
};

export default useAdminRentals;
