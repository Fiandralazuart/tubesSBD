import { notFound } from "next/navigation";

import ActivityLogView from "@/src/components/view/Admin/ActivityLog";
import AdminWorkspaceShell from "@/src/layouts/AdminWorkspaceShell";

export default function ActivityLogPreviewPage() {
	if (process.env.NODE_ENV !== "development") {
		notFound();
	}

	return (
		<AdminWorkspaceShell activeHref="/admin/activity-logs">
			<ActivityLogView />
		</AdminWorkspaceShell>
	);
}
