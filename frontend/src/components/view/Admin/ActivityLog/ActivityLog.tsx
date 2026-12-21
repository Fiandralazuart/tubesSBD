"use client";

import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useDebounce from "@/src/components/hooks/useDebounce";
import useAdminActivity, {
	AdminActivity,
} from "./useAdminActivity";

const columns: Column<AdminActivity>[] = [
	{ key: "nama_pengguna", title: "Actor" },
	{ key: "aktivitas", title: "Activity" },
	{ key: "tabel_terkait", title: "Table" },
	{ key: "id_data", title: "Record" },
	{ key: "dibuat_pada", title: "Time" },
];

const ActivityLogView = () => {
	const {
		activities,
		meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading,
	} = useAdminActivity();
	const debounce = useDebounce();

	const renderCell = (
		activity: AdminActivity,
		key: keyof AdminActivity | "actions",
	) => {
		if (key === "dibuat_pada") {
			return new Date(activity.dibuat_pada).toLocaleString("id-ID");
		}

		if (key === "actions") return "-";

		return String(activity[key] ?? "-");
	};

	return (
		<DataTable
			title="Activity log"
			description="Review chronological system activity."
			data={activities}
			columns={columns}
			renderCell={renderCell}
			loading={isLoading}
			search={search}
			searchPlaceholder="Search activity..."
			onSearch={(value) =>
				debounce(() => updateQuery({ search: value, page: 1 }), 500)
			}
			totalData={meta?.totalData}
			page={meta?.page ?? page}
			totalPage={meta?.totalPage ?? 1}
			limit={limit}
			onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
			onPageChange={(nextPage) => updateQuery({ page: nextPage })}
			itemLabel="activities"
		/>
	);
};

export default ActivityLogView;
