"use client";

import { ReactNode, useState } from "react";
import { Menu, Search } from "lucide-react";
import { useSession } from "next-auth/react";

import DashboardLayoutSidebar from "./DashboardLayoutSidebar";
import {
	adminSidebar,
	ownerSidebar,
	tenantSidebar,
} from "./DashboardLayoutSidebar/DashboardLayoutSidebant.constant";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface DashboardLayoutProps {
	title: string;
	description?: string;
	status?: string;
	children: ReactNode;
}

const sidebarMap = {
	ADMIN: adminSidebar,
	OWNER: ownerSidebar,
	TENANT: tenantSidebar,
	PEMILIK: ownerSidebar,
	PENYEWA: tenantSidebar,
};

const DashboardLayout = ({
	title,
	description,
	status,
	children,
}: DashboardLayoutProps) => {
	const [isOpen, setIsOpen] = useState(false);
	const { data: session, status: sessionStatus } = useSession();

	const role = session?.user?.role?.toUpperCase() as
		| keyof typeof sidebarMap
		| undefined;

	const sidebarItems = role ? sidebarMap[role] : [];

	if (sessionStatus === "loading") {
		return (
			<div className="flex h-screen items-center justify-center bg-slate-50">
				<div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
			</div>
		);
	}

	return (
		<div className="flex h-screen overflow-hidden bg-slate-50">
			<DashboardLayoutSidebar sidebarItems={sidebarItems} isOpen={isOpen} />

			<main className="flex min-w-0 flex-1 flex-col overflow-hidden">
				<header className="sticky top-0 z-20 border-b bg-white">
					<div className="flex h-20 items-center justify-between px-8">
						<div className="flex flex-1 items-center gap-3">
							<Button
								size="icon"
								variant="ghost"
								className="lg:hidden"
								onClick={() => setIsOpen(!isOpen)}
							>
								<Menu className="h-5 w-5" />
							</Button>

							<div className="relative w-full max-w-xl">
								<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
								<Input
									placeholder="Search properties..."
									className="w-full rounded-xl border border-transparent bg-slate-100 py-5 pl-10 pr-9 text-sm text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100"
								/>
							</div>
						</div>
					</div>
				</header>

				<div className="min-w-0 flex-1 overflow-y-auto p-8 py-4">
					<div className="flex items-center justify-between">
						<div>
							<h1 className="text-2xl font-bold tracking-tight">{title}</h1>

							{description && (
								<p className="mt-2 text-muted-foreground">{description}</p>
							)}
						</div>

						{status && (
							<div className="flex items-center gap-2 text-sm font-medium text-emerald-600">
								<div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
								<span>{status}</span>
							</div>
						)}
					</div>

					<div className="mt-8">{children}</div>
				</div>
			</main>
		</div>
	);
};

export default DashboardLayout;
