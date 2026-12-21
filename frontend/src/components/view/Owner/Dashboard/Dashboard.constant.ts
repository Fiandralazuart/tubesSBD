import { Column } from "@/src/components/common/DataTable/types";
import { Rental } from "@/src/types/sewa";

export const PENDING_PAGE_SIZE = 5;

export const COLUMN_PENDING: Column<Rental>[] = [
	{ key: "tenantName", title: "Tenant" },
	{ key: "propertyName", title: "Property" },
	{ key: "startDate", title: "Rental period" },
	{ key: "total", title: "Total" },
	{ key: "actions", title: "Actions", className: "text-right" },
];
