import type { Metadata } from "next";
import DashboardView from "@/src/components/view/Admin/Dashboard";

export const metadata: Metadata = {
	title: "Admin dashboard",
};

export default function AdminDashboardPage() {
	return <DashboardView />;
}
