import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../../providers";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<Providers>
			<DashboardLayout
				title="Profile Settings"
				description="Manage your personal information and account details."
			>
				{children}
			</DashboardLayout>
		</Providers>
	);
}
