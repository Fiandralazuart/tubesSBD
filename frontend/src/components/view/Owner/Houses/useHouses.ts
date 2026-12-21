"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import useQueryParams from "@/src/components/hooks/useQueryParams";
import { getErrorMessage } from "@/src/lib/error";
import rumahServices from "@/src/services/rumah.service";
import { IRumah, Meta } from "@/src/types/rumah";
import ownerPropertyServices from "../owner.service";
import { OwnerProperty } from "../owner.types";
import { toProperty } from "../owner.utils";

const useHouses = () => {
	const { page, limit, search, updateQuery } = useQueryParams();
	const queryClient = useQueryClient();

	// null = dialog tertutup, "new" = tambah, selain itu = ubah
	const [formTarget, setFormTarget] = useState<OwnerProperty | "new" | null>(
		null,
	);
	const [deleteTarget, setDeleteTarget] = useState<OwnerProperty | null>(null);

	const { data, isLoading, isError, refetch } = useQuery({
		queryKey: ["owner", "houses", page, limit, search],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({ page, limit, search });
			const response = result.data.data;

			return {
				data: (response.data as IRumah[]).map(toProperty),
				meta: response.meta as Meta,
			};
		},
	});

	const { mutate: togglePublish, isPending: isPublishing } = useMutation({
		mutationFn: (property: OwnerProperty) =>
			ownerPropertyServices.update(property.id, {
				status_publikasi: !property.isPublished,
			}),
		onSuccess: (_, property) => {
			toast.success(
				property.isPublished
					? `${property.name} is now a draft.`
					: `${property.name} is now published.`,
			);
			queryClient.invalidateQueries({ queryKey: ["owner"] });
		},
		onError: (error) => {
			toast.error(getErrorMessage(error, "Failed to update property"));
		},
	});

	// Mundur satu halaman jika baris terakhir di halaman ini dihapus
	const afterDelete = () => {
		if (data?.data.length === 1 && page > 1) {
			updateQuery({ page: page - 1 });
		}
	};

	return {
		dataProperty: data?.data ?? [],
		meta: data?.meta,
		limit,
		search,
		updateQuery,
		isLoading,
		isError,
		refetch,
		togglePublish,
		isPublishing,
		formTarget,
		setFormTarget,
		deleteTarget,
		setDeleteTarget,
		afterDelete,
	};
};

export default useHouses;
