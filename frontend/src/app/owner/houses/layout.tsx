import DashboardLayout from "@/src/layouts/DashboardLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<DashboardLayout title="My Properties" description="Add, update, and publish the homes you rent out.">
			{children}
		</DashboardLayout>
	);
}
