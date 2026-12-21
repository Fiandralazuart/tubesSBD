import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../providers";

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
	return <Providers><DashboardLayout title="Owner Workspace" description="Kelola properti dan permintaan sewa.">{children}</DashboardLayout></Providers>;
}
