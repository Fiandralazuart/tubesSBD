"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
	Activity,
	Building2,
	ClipboardList,
	HardDrive,
	House,
	LayoutDashboard,
	LogOut,
	Menu,
	Search,
	ShieldCheck,
	UserRound,
	Users,
	X,
} from "lucide-react";
import { ReactNode, useState } from "react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const adminNavigation = [
	{
		label: "Dashboard",
		href: "/admin/dashboard",
		icon: LayoutDashboard,
	},
	{
		label: "User Management",
		href: "/admin/users",
		icon: Users,
	},
	{
		label: "Property Management",
		href: "/admin/houses",
		icon: Building2,
	},
	{
		label: "Rental Management",
		href: "/admin/rentals",
		icon: ClipboardList,
	},
	{
		label: "Activity Logs",
		href: "/admin/activity-logs",
		icon: Activity,
	},
	{
		label: "Database Security",
		href: "/admin/database-security",
		icon: ShieldCheck,
	},
	{
		label: "Backup & Recovery",
		href: "/admin/backup",
		icon: HardDrive,
	},
];

interface AdminWorkspaceShellProps {
	children: ReactNode;
	activeHref?: string;
}

export default function AdminWorkspaceShell({
	children,
	activeHref,
}: AdminWorkspaceShellProps) {
	const pathname = usePathname();
	const activePath = activeHref ?? pathname;
	const { data: session } = useSession();
	const [sidebarOpen, setSidebarOpen] = useState(false);
	const [signOutOpen, setSignOutOpen] = useState(false);

	const userName = session?.user?.name || "Administrator";
	const userRole = session?.user?.role || "ADMIN";
	const initials = userName
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<div className="flex h-screen overflow-hidden bg-slate-50 text-slate-950">
			{sidebarOpen && (
				<button
					type="button"
					aria-label="Close sidebar"
					onClick={() => setSidebarOpen(false)}
					className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
				/>
			)}

			<aside
				className={cn(
					"fixed inset-y-0 left-0 z-50 flex w-72 shrink-0 flex-col border-r border-slate-800 bg-slate-950 text-slate-300 transition-transform lg:relative lg:translate-x-0",
					sidebarOpen ? "translate-x-0" : "-translate-x-full",
				)}
			>
				<div className="flex items-center justify-between px-6 pt-6">
					<Link
						href="/admin/dashboard"
						className="flex items-center gap-3"
						aria-label="RentHouse admin workspace"
					>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
							<House className="h-5 w-5" />
						</span>
						<span>
							<span className="block text-lg font-bold text-white">
								RentHouse
							</span>
							<span className="block text-xs text-slate-400">
								Property Rental Management
							</span>
						</span>
					</Link>

					<button
						type="button"
						aria-label="Close sidebar"
						onClick={() => setSidebarOpen(false)}
						className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
					>
						<X className="h-5 w-5" />
					</button>
				</div>

				<div className="mt-8 px-4">
					<div className="flex items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-3">
						<Avatar size="lg" className="bg-blue-600 text-white">
							<AvatarFallback className="bg-blue-600 text-sm font-semibold text-white">
								{initials}
							</AvatarFallback>
						</Avatar>
						<div className="min-w-0">
							<p className="truncate text-sm font-semibold text-white">
								{userName}
							</p>
							<p className="text-xs text-slate-400">
								{userRole === "ADMIN"
									? "Administrator"
									: userRole === "PEMILIK"
										? "Owner"
										: userRole === "PENYEWA"
											? "Tenant"
											: userRole}
							</p>
						</div>
					</div>
				</div>

				<div className="mt-5 px-4">
					<div className="flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-2.5">
						<Search className="h-4 w-4 text-slate-500" />
						<Input
							disabled
							placeholder="Quick search..."
							aria-label="Quick search"
							className="h-auto border-0 bg-transparent p-0 text-sm text-white shadow-none placeholder:text-slate-500 disabled:opacity-100"
						/>
					</div>
				</div>

				<nav aria-label="Admin workspace" className="mt-8 flex-1 overflow-y-auto">
					<p className="mb-3 px-6 text-xs font-semibold uppercase tracking-widest text-slate-500">
						Menu
					</p>
					<div className="space-y-1 px-3">
						{adminNavigation.map((item) => {
							const Icon = item.icon;
							const isActive =
								activePath === item.href ||
								activePath.startsWith(`${item.href}/`);

							return (
								<Link
									key={item.href}
									href={item.href}
									aria-current={isActive ? "page" : undefined}
									onClick={() => setSidebarOpen(false)}
									className={cn(
										"group flex items-center justify-between rounded-2xl px-4 py-3 transition-all",
										isActive
											? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
											: "text-slate-400 hover:bg-slate-900 hover:text-white",
									)}
								>
									<span className="flex items-center gap-3">
										<Icon className="h-5 w-5" />
										<span className="text-sm font-medium">
											{item.label}
										</span>
									</span>
									{isActive && (
										<span className="h-2 w-2 rounded-full bg-white" />
									)}
								</Link>
							);
						})}
					</div>
				</nav>

				<div className="border-t border-slate-800 p-4">
					<button
						type="button"
						onClick={() => setSignOutOpen(true)}
						className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-900 hover:text-red-400"
					>
						<LogOut className="h-5 w-5" />
						Sign Out
					</button>
				</div>
			</aside>

			<main className="flex min-w-0 flex-1 flex-col overflow-hidden">
				<header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
					<div className="flex h-20 items-center gap-3 px-5 sm:px-8">
						<Button
							size="icon"
							variant="ghost"
							className="lg:hidden"
							onClick={() => setSidebarOpen(true)}
							aria-label="Open sidebar"
						>
							<Menu className="h-5 w-5" />
						</Button>

						<div className="relative w-full max-w-xl">
							<Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
							<Input
								placeholder="Search properties..."
								className="h-11 w-full rounded-xl border-transparent bg-slate-100 pl-10 pr-9 text-sm text-slate-800 shadow-none placeholder:text-slate-400"
							/>
						</div>

						<div className="ml-auto">
							<DropdownMenu>
								<DropdownMenuTrigger className="flex items-center gap-3 rounded-full text-left outline-none">
									<Avatar size="lg" className="bg-blue-100 text-blue-700">
										<AvatarFallback className="bg-blue-100 text-sm font-semibold text-blue-700">
											{initials}
										</AvatarFallback>
									</Avatar>
									<span className="hidden text-left sm:block">
										<span className="block text-sm font-semibold">
											{userName}
										</span>
										<span className="block text-xs text-slate-500">
											Admin workspace
										</span>
									</span>
								</DropdownMenuTrigger>

								<DropdownMenuContent align="end" className="w-48">
									<DropdownMenuItem>
										<UserRound />
										Profile settings
									</DropdownMenuItem>
									<DropdownMenuItem
										onClick={() => setSignOutOpen(true)}
										className="text-red-600"
									>
										<LogOut />
										Sign out
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</div>
					</div>
				</header>

				<div className="min-w-0 flex-1 overflow-y-auto">
					<div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12">
						{children}
					</div>
				</div>
			</main>

			<Dialog
				open={signOutOpen}
				onOpenChange={(open) => setSignOutOpen(open)}
			>
				<DialogContent
					showCloseButton={false}
					className="max-w-[520px] rounded-[26px] p-7 sm:p-8"
				>
					<DialogHeader>
						<DialogTitle className="text-3xl font-extrabold tracking-tight">
							Sign out of RentHouse?
						</DialogTitle>
						<DialogDescription className="text-base leading-6 text-[#666875]">
							You can sign in again from any of the three demo
							accounts.
						</DialogDescription>
					</DialogHeader>

					<DialogFooter className="mx-0 mb-0 flex-col items-start gap-3 border-0 bg-transparent p-0 sm:flex-col">
						<Button
							type="button"
							onClick={() =>
								signOut({
									callbackUrl: "/auth/login",
								})
							}
							className="h-11 w-fit rounded-full bg-[#2158f5] px-6 text-sm font-semibold text-white hover:bg-[#1749df]"
						>
							Sign out
						</Button>
						<Button
							type="button"
							variant="outline"
							onClick={() => setSignOutOpen(false)}
							className="h-11 w-fit rounded-full px-6"
						>
							Close
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
}
