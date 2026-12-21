import { Suspense } from "react";
import type { Metadata } from "next";

import HousesView from "@/src/components/view/Owner/Houses";

export const metadata: Metadata = {
	title: "My Properties",
};

export default function OwnerHousesPage() {
	return (
		<Suspense>
			<HousesView />
		</Suspense>
	);
}
