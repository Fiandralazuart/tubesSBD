import { Suspense } from "react";
import type { Metadata } from "next";

import ExploreView from "@/src/components/view/Tenant/Explore";

export const metadata: Metadata = {
	title: "Explore Properties",
};

export default function TenantExplorePage() {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<ExploreView />
		</Suspense>
	);
}
