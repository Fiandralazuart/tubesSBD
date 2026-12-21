"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { ChevronRight, House, LogOut, Search } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SidebarItem } from "./DashboardLayoutSidebant.constant";

interface Props {
	sidebarItems: SidebarItem[];
	isOpen: boolean;
}

export default function DashboardLayoutSidebar({
	sidebarItems,
	isOpen,
}: Props) {
	const pathname = usePathname();
	const { data: session } = useSession();

	const userName = session?.user?.name || "User";
	const userRole = session?.user?.role;

	const initials = userName
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	const formatRole = (role?: string) => {
		if (!role) return "User";

		const roleMap: Record<string, string> = {
			ADMIN: "Administrator",
			ADMINISTRATOR: "Administrator",
			OWNER: "Owner",
			TENANT: "Tenant",
			PEMILIK: "Owner",
			PENYEWA: "Tenant",
		};

		const normalizedRole = role.toUpperCase();

		return (
			roleMap[normalizedRole] ||
			role
				.toLowerCase()
				.replace(/_/g, " ")
				.replace(/\b\w/g, (char) => char.toUpperCase())
		);
	};

	return (
		<aside
			className={cn(
				"fixed left-0 top-0 z-50 flex h-screen w-72 flex-col border-r border-slate-800 bg-slate-950 text-slate-300 transition-transform lg:relative",
				{
					"-translate-x-full lg:translate-x-0": !isOpen,
					"translate-x-0": isOpen,
				},
			)}
		>
			{/* BRAND */}
			<div className="px-6 pt-6">
				<Link href="/" className="flex items-center gap-3">
					<span className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-white">
						<House size={22} />
					</span>

					<div>
						<h1 className="text-lg font-bold text-white">RentHouse</h1>

						<p className="text-xs text-slate-400">Property Rental Management</p>
					</div>
				</Link>
			</div>

			{/* USER PROFILE */}
			<div className="mt-8 px-4">
				<div className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900 p-3 transition hover:bg-slate-800">
					<div className="flex items-center gap-3">
						<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-600 font-semibold text-white">
							{initials || "U"}
						</div>

						<div className="min-w-0">
							<h2 className="truncate text-sm font-semibold text-white">
								{userName}
							</h2>

							<p className="text-xs text-slate-400">{formatRole(userRole)}</p>
						</div>
					</div>

					<ChevronRight size={18} className="shrink-0 text-slate-500" />
				</div>
			</div>

			{/* QUICK SEARCH */}
			<div className="mt-5 px-4">
				<div className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2">
					<Search size={18} className="text-slate-500" />

					<input
						type="text"
						placeholder="Quick search..."
						className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
					/>
				</div>
			</div>

			{/* NAVIGATION MENU */}
			<div className="mt-8 flex-1 overflow-y-auto">
				<p className="mb-3 px-6 text-xs font-semibold uppercase tracking-widest text-slate-500">
					Menu
				</p>

				<div className="space-y-1 px-3">
					{sidebarItems.map((item) => {
						const Icon = item.icon;

						const active =
							pathname === item.href || pathname.startsWith(item.href + "/");

						return (
							<Link
								key={item.key}
								href={item.href}
								className={cn(
									"group flex items-center justify-between rounded-2xl px-4 py-3 transition-all duration-200",
									active
										? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
										: "text-slate-400 hover:bg-slate-800 hover:text-white",
								)}
							>
								<div className="flex items-center gap-3">
									<Icon size={20} />

									<span className="text-sm font-medium">{item.label}</span>
								</div>

								{active && <div className="h-2 w-2 rounded-full bg-white" />}
							</Link>
						);
					})}
				</div>
			</div>

			{/* SIGN OUT */}
			<div className="border-t border-slate-800 p-4">
				<button
					onClick={() =>
						signOut({
							callbackUrl: "/auth/login",
						})
					}
					className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-md font-medium text-slate-300 transition hover:bg-slate-800 hover:text-red-400"
				>
					<LogOut size={20} />
					Sign Out
				</button>
			</div>
		</aside>
	);
}
