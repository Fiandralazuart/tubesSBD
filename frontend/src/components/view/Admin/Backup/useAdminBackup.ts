"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import backupServices from "@/src/services/backup.service";
import { getErrorMessage } from "@/src/lib/error";
import { Backup } from "@/src/types/backup";

export type AdminBackup = Backup & { id: string };

const useAdminBackup = () => {
	const queryClient = useQueryClient();
	const query = useQuery({
		queryKey: ["admin", "backups"],
		queryFn: async () => {
			const result = await backupServices.getAll();
			return (result.data.data ?? []).map((backup: Backup) => ({
				...backup,
				id: String(backup.id_backup),
			})) as AdminBackup[];
		},
	});

	const invalidate = () =>
		queryClient.invalidateQueries({ queryKey: ["admin", "backups"] });

	const create = useMutation({
		mutationFn: backupServices.create,
		onSuccess: () => {
			toast.success("Backup dibuat");
			invalidate();
		},
		onError: (error) => toast.error(getErrorMessage(error, "Failed to create backup")),
	});

	const restore = useMutation({
		mutationFn: ({ id, confirmation }: { id: number; confirmation: string }) =>
			backupServices.restore(id, confirmation),
		onSuccess: () => toast.success("Database dipulihkan"),
		onError: (error) => toast.error(getErrorMessage(error, "Failed to restore backup")),
	});

	const remove = useMutation({
		mutationFn: backupServices.delete,
		onSuccess: () => {
			toast.success("Backup dihapus");
			invalidate();
		},
		onError: (error) => toast.error(getErrorMessage(error, "Failed to delete backup")),
	});

	return {
		backups: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
		create,
		restore,
		remove,
	};
};

export default useAdminBackup;
