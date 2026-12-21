import { notFound } from "next/navigation";

import BackupView from "@/src/components/view/Admin/Backup";
import AdminWorkspaceShell from "@/src/layouts/AdminWorkspaceShell";

export default function BackupPreviewPage() {
	if (process.env.NODE_ENV !== "development") {
		notFound();
	}

	return (
		<AdminWorkspaceShell activeHref="/admin/backup">
			<BackupView />
		</AdminWorkspaceShell>
	);
}
