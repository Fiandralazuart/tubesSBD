"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import rumahServices from "@/src/services/rumah.service";
import { getErrorMessage } from "@/src/lib/error";
import { CreateRumahDTO, IRumah, UpdateRumahDTO } from "@/src/types/rumah";

const useOwnerProperties = () => {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["owner", "properties"],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as IRumah[];
		},
	});

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ["owner", "properties"] });

	const create = useMutation({
		mutationFn: (payload: CreateRumahDTO) =>
			rumahServices.createRumah(payload),
		onSuccess: () => {
			toast.success("Property created");
			invalidate();
		},
		onError: (error) => toast.error(getErrorMessage(error, "Failed to create property")),
	});

	const update = useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: UpdateRumahDTO }) =>
			rumahServices.updateRumah(payload, id),
		onSuccess: () => {
			toast.success("Property updated");
			invalidate();
		},
		onError: (error) => toast.error(getErrorMessage(error, "Failed to update property")),
	});

	const remove = useMutation({
		mutationFn: (id: string) => rumahServices.deleteRumah(id),
		onSuccess: () => {
			toast.success("Property deleted");
			invalidate();
		},
		onError: (error) => toast.error(getErrorMessage(error, "Failed to delete property")),
	});

	return {
		properties: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		create,
		update,
		remove,
	};
};

export default useOwnerProperties;
