import { Suspense } from "react";
import type { Metadata } from "next";

import DashboardView from "@/src/components/view/Owner/Dashboard";

export const metadata: Metadata = {
	title: "Dashboard",
};

export default function OwnerDashboardPage() {
	return (
		<Suspense>
			<DashboardView />
		</Suspense>
	);
}
