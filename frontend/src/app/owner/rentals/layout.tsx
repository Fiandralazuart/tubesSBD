import DashboardLayout from "@/src/layouts/DashboardLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<DashboardLayout title="Rental Requests" description="Review requests and follow each stay from approval to completion.">
			{children}
		</DashboardLayout>
	);
}
