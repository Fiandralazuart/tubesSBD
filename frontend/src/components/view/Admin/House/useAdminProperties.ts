"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import rumahServices from "@/src/services/rumah.service";
import { getErrorMessage } from "@/src/lib/error";
import { CreateRumahDTO, IRumah, UpdateRumahDTO } from "@/src/types/rumah";

const useAdminProperties = () => {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["admin", "properties"],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as IRumah[];
		},
	});

	const remove = useMutation({
		mutationFn: (id: string) => rumahServices.deleteRumah(id),
		onSuccess: () => {
			toast.success("Properti dihapus");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal menghapus properti")),
	});

	const create = useMutation({
		mutationFn: (payload: CreateRumahDTO) =>
			rumahServices.createRumah(payload),
		onSuccess: () => {
			toast.success("Properti dibuat");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal membuat properti")),
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdateRumahDTO }) =>
			rumahServices.updateRumah(payload, id),
		onSuccess: () => {
			toast.success("Properti diperbarui");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Gagal memperbarui properti")),
	});

	return {
		properties: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		remove,
		create,
		update,
	};
};

export default useAdminProperties;
