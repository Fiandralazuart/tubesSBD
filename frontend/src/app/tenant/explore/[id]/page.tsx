import { Suspense } from "react";
import type { Metadata } from "next";

import PropertyDetailView from "@/src/components/view/Tenant/PropertyDetail";

export const metadata: Metadata = {
	title: "Property Details",
};

async function PropertyDetailContent({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	return <PropertyDetailView id={id} />;
}

export default function TenantPropertyDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<PropertyDetailContent params={params} />
		</Suspense>
	);
}
