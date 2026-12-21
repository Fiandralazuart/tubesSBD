"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import sewaServices from "@/src/services/sewa.service";
import { getErrorMessage } from "@/src/lib/error";
import { ISewa, StatusSewa } from "@/src/types/sewa";

const useOwnerRentals = () => {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["owner", "rentals"],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as ISewa[];
		},
	});

	const update = useMutation({
		mutationFn: ({ id, status, reason }: {
			id: string;
			status: StatusSewa;
			reason?: string;
		}) =>
			sewaServices.updateSewa(
				{
					status_sewa: status as Exclude<StatusSewa, "MENUNGGU">,
					alasan_pembatalan: reason,
				},
				id,
			),
		onSuccess: () => {
			toast.success("Status sewa diperbarui");
			queryClient.invalidateQueries({ queryKey: ["owner", "rentals"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal memperbarui status sewa")),
	});

	return {
		rentals: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		update,
	};
};

export default useOwnerRentals;
