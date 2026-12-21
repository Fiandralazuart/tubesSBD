"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import rumahServices from "@/src/services/rumah.service";
import { getErrorMessage } from "@/src/lib/error";
import { CreateRumahDTO, IRumah, UpdateRumahDTO } from "@/src/types/rumah";
import useQueryParams from "@/src/components/hooks/useQueryParams";

export type AdminProperty = IRumah & { id: string };

const useAdminProperties = () => {
	const queryClient = useQueryClient();
	const { page, limit, search, updateQuery } = useQueryParams();
	const query = useQuery({
		queryKey: ["admin", "properties", page, limit, search],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({ page, limit, search });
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
			toast.success("Property deleted");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to delete property")),
	});

	const create = useMutation({
		mutationFn: (payload: CreateRumahDTO) =>
			rumahServices.createRumah(payload),
		onSuccess: () => {
			toast.success("Property created");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to create property")),
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdateRumahDTO }) =>
			rumahServices.updateRumah(payload, id),
		onSuccess: () => {
			toast.success("Property updated");
			queryClient.invalidateQueries({ queryKey: ["admin", "properties"] });
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Failed to update property")),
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
		create,
		update,
	};
};

export default useAdminProperties;
