import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../providers";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
	return <Providers><DashboardLayout title="Owner Workspace" description="Manage your properties and rental requests.">{children}</DashboardLayout></Providers>;
}
