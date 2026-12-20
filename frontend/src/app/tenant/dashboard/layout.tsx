import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../../providers";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<Providers>
			<DashboardLayout
				title="Dashboard"
				description="Manage requests and discover homes matched to your lifestyle."
			>
				{children}
			</DashboardLayout>
		</Providers>
	);
}
