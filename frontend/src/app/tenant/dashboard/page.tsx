import type { Metadata } from "next";

import DashboardView from "@/src/components/view/Tenant/Dashboard";

export const metadata: Metadata = {
	title: "Dashboard",
};

export default function TenantDashboardPage() {
	return <DashboardView />;
}
