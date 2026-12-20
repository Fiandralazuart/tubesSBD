import { Suspense } from "react";
import type { Metadata } from "next";
import UsersView from "@/src/components/view/Admin/User";

export const instant = false;

export const metadata: Metadata = {
	title: "User Management",
};

export default function UsersPage() {
	return (
		<Suspense fallback={<div>Loading...</div>}>
			<UsersView />
		</Suspense>
	);
}
