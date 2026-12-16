import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../../providers";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<Providers>
			<DashboardLayout
				title="Manage Users"
				description="View, search, and manage all available users across your organization."
				status="Live"
			>
				{children}
			</DashboardLayout>
		</Providers>
	);
}
