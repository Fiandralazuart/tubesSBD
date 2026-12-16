import { notFound } from "next/navigation";

import RentalsView from "@/src/components/view/Admin/Rental";
import AdminWorkspaceShell from "@/src/layouts/AdminWorkspaceShell";

export default function RentalsPreviewPage() {
	if (process.env.NODE_ENV !== "development") {
		notFound();
	}

	return (
		<AdminWorkspaceShell activeHref="/admin/rentals">
			<RentalsView />
		</AdminWorkspaceShell>
	);
}
