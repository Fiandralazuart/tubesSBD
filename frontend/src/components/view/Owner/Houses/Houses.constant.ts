import { Column } from "@/src/components/common/DataTable/types";
import { OwnerProperty } from "../owner.types";

export const COLUMN_HOUSE: Column<OwnerProperty>[] = [
	{ key: "name", title: "Property" },
	{ key: "city", title: "City" },
	{ key: "type", title: "Type" },
	{ key: "pricePerNight", title: "Price / night" },
	{ key: "isPublished", title: "Status" },
	{ key: "actions", title: "Actions", className: "text-right" },
];
