import { Column } from "@/src/components/common/DataTable/types";
import { Rental, StatusSewa, UpdateSewaDTO } from "@/src/types/sewa";

export type RentalAction = "approve" | "reject" | "start" | "complete";

export const RENTAL_ACTIONS: Record<
	RentalAction,
	{
		label: string;
		title: string;
		description: string;
		status: UpdateSewaDTO["status_sewa"];
		success: string;
	}
> = {
	approve: {
		label: "Approve",
		title: "Approve request",
		description: "The tenant's booking will be marked as approved.",
		status: "DISETUJUI",
		success: "approved",
	},
	reject: {
		label: "Reject",
		title: "Reject request",
		description: "The request will be cancelled and can't be restored.",
		status: "DIBATALKAN",
		success: "rejected",
	},
	start: {
		label: "Start stay",
		title: "Start stay",
		description: "Use this once the tenant has checked in.",
		status: "BERLANGSUNG",
		success: "started",
	},
	complete: {
		label: "Complete",
		title: "Complete stay",
		description: "Use this once the tenant has checked out.",
		status: "SELESAI",
		success: "completed",
	},
};

// Perubahan status yang diizinkan backend untuk PEMILIK
export const ACTIONS_BY_STATUS: Record<StatusSewa, RentalAction[]> = {
	MENUNGGU: ["approve", "reject"],
	DISETUJUI: ["start"],
	BERLANGSUNG: ["complete"],
	SELESAI: [],
	DIBATALKAN: [],
};

export const COLUMN_RENTAL: Column<Rental>[] = [
	{ key: "tenantName", title: "Tenant" },
	{
		key: "propertyName",
		title: "Property",
		className: "min-w-40 whitespace-normal",
	},
	{ key: "startDate", title: "Rental period" },
	{ key: "total", title: "Total" },
	{ key: "status", title: "Status" },
	{ key: "actions", title: "Actions", className: "text-right" },
];
