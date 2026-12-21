"use client";

import { useQuery } from "@tanstack/react-query";
import activityServices from "@/src/services/activity.service";
import { ActivityLog } from "@/src/types/activity";
import useQueryParams from "@/src/components/hooks/useQueryParams";

export type AdminActivity = ActivityLog & { id: string };

const useAdminActivity = () => {
	const { page, limit, search, updateQuery } = useQueryParams();
	const query = useQuery({
		queryKey: ["admin", "activity", page, limit, search],
		queryFn: async () => {
			const result = await activityServices.getAll({ page, limit, search });
			const response = result.data.data;

			return {
				data: (response.data ?? []).map((activity: ActivityLog) => ({
					...activity,
					id: activity.id_log,
				})) as AdminActivity[],
				meta: response.meta,
			};
		},
	});

	return {
		activities: query.data?.data ?? [],
		meta: query.data?.meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
	};
};

export default useAdminActivity;
