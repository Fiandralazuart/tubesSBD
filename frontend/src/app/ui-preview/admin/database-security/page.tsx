import { notFound } from "next/navigation";

import DatabaseSecurityView from "@/src/components/view/Admin/DatabaseSecurity";
import AdminWorkspaceShell from "@/src/layouts/AdminWorkspaceShell";

export default function DatabaseSecurityPreviewPage() {
	if (process.env.NODE_ENV !== "development") {
		notFound();
	}

	return (
		<AdminWorkspaceShell activeHref="/admin/database-security">
			<DatabaseSecurityView />
		</AdminWorkspaceShell>
	);
}
