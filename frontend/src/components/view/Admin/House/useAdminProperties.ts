"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import rumahServices from "@/src/services/rumah.service";
import { getErrorMessage } from "@/src/lib/error";
import { IRumah, UpdateRumahDTO } from "@/src/types/rumah";
import useQueryParams from "@/src/components/hooks/useQueryParams";

export type AdminProperty = IRumah & {
	id: string;
};

const useAdminProperties = () => {
	const queryClient = useQueryClient();
	const { page, limit, search, updateQuery } = useQueryParams();

	const query = useQuery({
		queryKey: ["admin", "properties", page, limit, search],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({
				page,
				limit,
				search,
			});

			const response = result.data.data;

			return {
				data: (response.data ?? []).map((property: IRumah) => ({
					...property,
					id: String(property.id_rumah),
				})) as AdminProperty[],
				meta: response.meta,
			};
		},
	});

	const remove = useMutation({
		mutationFn: (id: string) => rumahServices.deleteRumah(id),

		onSuccess: () => {
			toast.success("Properti berhasil dihapus");
			queryClient.invalidateQueries({
				queryKey: ["admin", "properties"],
			});
		},

		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal menghapus properti")),
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdateRumahDTO }) =>
			rumahServices.updateRumah(payload, id),

		onSuccess: () => {
			toast.success("Properti berhasil diperbarui");
			queryClient.invalidateQueries({
				queryKey: ["admin", "properties"],
			});
		},

		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal memperbarui properti")),
	});

	return {
		properties: query.data?.data ?? [],
		meta: query.data?.meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		remove,
		update,
	};
};

export default useAdminProperties;
