"use client";

import { useSession } from "next-auth/react";

import { Providers } from "../providers";
import AdminWorkspaceShell from "@/src/layouts/AdminWorkspaceShell";

function AdminWorkspaceLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	const { status } = useSession();

	if (status === "loading") {
		return (
			<div className="flex min-h-screen items-center justify-center bg-[#f5f4f8]">
				<div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
			</div>
		);
	}

	return <AdminWorkspaceShell>{children}</AdminWorkspaceShell>;
}

export default function Layout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<Providers>
			<AdminWorkspaceLayout>{children}</AdminWorkspaceLayout>
		</Providers>
	);
}
