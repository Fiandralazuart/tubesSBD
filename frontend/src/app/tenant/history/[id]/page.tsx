import { Suspense } from "react";
import type { Metadata } from "next";

import RentalDetailView from "@/src/components/view/Tenant/RentalDetail";

export const metadata: Metadata = {
	title: "Rental History Details",
};

async function HistoryDetailContent({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	const { id } = await params;

	return <RentalDetailView id={id} />;
}

export default function TenantHistoryDetailPage({
	params,
}: {
	params: Promise<{ id: string }>;
}) {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<HistoryDetailContent params={params} />
		</Suspense>
	);
}
