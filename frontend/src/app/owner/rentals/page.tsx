import { Suspense } from "react";
import type { Metadata } from "next";

import RentalsView from "@/src/components/view/Owner/Rentals";

export const metadata: Metadata = {
	title: "Rental Requests",
};

export default function OwnerRentalsPage() {
	return (
		<Suspense>
			<RentalsView />
		</Suspense>
	);
}
