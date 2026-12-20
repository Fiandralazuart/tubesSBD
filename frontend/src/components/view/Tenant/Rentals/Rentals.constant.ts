import { Column } from "@/src/components/common/DataTable/types";
import { Rental } from "@/src/types/sewa";

export const RENTAL_CONFIG = {
	detailBase: "/tenant/history",
	searchPlaceholder: "Search rental history...",
	emptyMessage: "Your rental history is empty.",
};

export const COLUMN_RENTAL: Column<Rental>[] = [
	{
		key: "code",
		title: "RENTAL ID",
		className: "text-start",
	},
	{
		key: "propertyName",
		title: "PROPERTY",
		className: "text-start",
	},
	{
		key: "startDate",
		title: "RENTAL PERIOD",
		className: "text-start",
	},
	{
		key: "total",
		title: "TOTAL",
		className: "text-start",
	},
	{
		key: "status",
		title: "STATUS",
		className: "text-start",
	},
	{
		key: "actions",
		title: "",
		className: "w-[110px] text-end",
	},
];
