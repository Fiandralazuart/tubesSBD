import DashboardLayout from "@/src/layouts/DashboardLayout";
import { Providers } from "../../providers";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<Providers>
			<DashboardLayout
				title="Rental History"
				description="Track your rental requests, active rentals, and past stays in one place."
			>
				{children}
			</DashboardLayout>
		</Providers>
	);
}
