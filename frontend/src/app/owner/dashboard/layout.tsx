import DashboardLayout from "@/src/layouts/DashboardLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
	return (
		<DashboardLayout title="Dashboard" description="Keep an eye on your properties and incoming rental requests.">
			{children}
		</DashboardLayout>
	);
}




// awoakwokaowkaokwoakowaokwoakwoakowkaokwoakwoakowkaokwoakwokwokaokawokwkawo