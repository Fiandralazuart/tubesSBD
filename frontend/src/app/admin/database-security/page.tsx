import type { Metadata } from "next";
import DatabaseSecurityView from "@/src/components/view/Admin/DatabaseSecurity";

export const metadata: Metadata = {
	title: "Database security",
};

export default function DatabaseSecurityPage() {
	return <DatabaseSecurityView />;
}
