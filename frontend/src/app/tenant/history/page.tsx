import type { Metadata } from "next";

import RentalsView from "@/src/components/view/Tenant/Rentals";

export const metadata: Metadata = {
	title: "Rental History",
};

export default function TenantHistoryPage() {
	return <RentalsView />;
}
