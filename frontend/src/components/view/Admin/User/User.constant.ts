import { Column } from "@/src/components/common/DataTable/types";
import { User } from "@/src/types/user";

export const COLUMN_USER: Column<User>[] = [
	{
		key: "name",
		title: "USER",
		className: "w-[45%] text-start",
	},
	{
		key: "role",
		title: "ROLE",
		className: "text-center",
	},
	{
		key: "createdAt",
		title: "JOINED",
		className: "text-center",
	},
	{
		key: "actions",
		title: "ACTIONS",
		className: "w-[80px] text-center",
	},
];
