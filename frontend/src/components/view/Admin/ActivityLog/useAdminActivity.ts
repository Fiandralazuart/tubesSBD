"use client";

import { useQuery } from "@tanstack/react-query";
import activityServices from "@/src/services/activity.service";
import { ActivityLog } from "@/src/types/activity";

const useAdminActivity = () => {
	const query = useQuery({
		queryKey: ["admin", "activity"],
		queryFn: async () => {
			const result = await activityServices.getAll({ page: 1, limit: 100 });
			return (result.data.data.data ?? []) as ActivityLog[];
		},
	});

	return {
		activities: query.data ?? [],
		isLoading: query.isLoading,
		isError: query.isError,
		refetch: query.refetch,
	};
};

export default useAdminActivity;
