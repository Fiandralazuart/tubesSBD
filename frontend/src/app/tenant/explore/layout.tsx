import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../../providers";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<Providers>
			<DashboardLayout
				title="Explore Properties"
				description="Discover verified homes thoughtfully selected for comfortable living."
			>
				{children}
			</DashboardLayout>
		</Providers>
	);
}
