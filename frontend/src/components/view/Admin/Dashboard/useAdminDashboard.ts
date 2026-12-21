"use client";

import { useQuery } from "@tanstack/react-query";
import activityServices from "@/src/services/activity.service";
import backupServices from "@/src/services/backup.service";
import rumahServices from "@/src/services/rumah.service";
import sewaServices from "@/src/services/sewa.service";
import penggunaServices from "@/src/services/user.service";
import { ActivityLog } from "@/src/types/activity";

export type DashboardActivity = ActivityLog & { id: string };

const useAdminDashboard = () => {
	const usersQuery = useQuery({
		queryKey: ["admin", "dashboard", "users"],
		queryFn: async () => {
			const result = await penggunaServices.getAllPengguna({
				page: 1,
				limit: 1,
			});
			return result.data.data.meta?.totalData ?? 0;
		},
	});

	const propertiesQuery = useQuery({
		queryKey: ["admin", "dashboard", "properties"],
		queryFn: async () => {
			const result = await rumahServices.getAllRumah({
				page: 1,
				limit: 1,
			});
			return result.data.data.meta?.totalData ?? 0;
		},
	});

	const rentalsQuery = useQuery({
		queryKey: ["admin", "dashboard", "rentals"],
		queryFn: async () => {
			const result = await sewaServices.getAllSewa({
				page: 1,
				limit: 1,
			});
			return result.data.data.meta?.totalData ?? 0;
		},
	});

	const activitiesQuery = useQuery({
		queryKey: ["admin", "dashboard", "activities"],
		queryFn: async () => {
			const result = await activityServices.getAll({
				page: 1,
				limit: 5,
			});
			return (result.data.data.data ?? []).map((activity: ActivityLog) => ({
				...activity,
				id: activity.id_log,
			})) as DashboardActivity[];
		},
	});

	const backupsQuery = useQuery({
		queryKey: ["admin", "dashboard", "backups"],
		queryFn: async () => {
			const result = await backupServices.getAll();
			return (result.data.data ?? []).length;
		},
	});

	return {
		data: {
			userCount: usersQuery.data ?? 0,
			propertyCount: propertiesQuery.data ?? 0,
			rentalCount: rentalsQuery.data ?? 0,
			backupCount: backupsQuery.data ?? 0,
			activities: activitiesQuery.data ?? [],
		},
		isLoading: activitiesQuery.isLoading,
		isError:
			usersQuery.isError ||
			propertiesQuery.isError ||
			rentalsQuery.isError ||
			activitiesQuery.isError ||
			backupsQuery.isError,
		refetch: () => {
			usersQuery.refetch();
			propertiesQuery.refetch();
			rentalsQuery.refetch();
			activitiesQuery.refetch();
			backupsQuery.refetch();
		},
	};
};

export default useAdminDashboard;
