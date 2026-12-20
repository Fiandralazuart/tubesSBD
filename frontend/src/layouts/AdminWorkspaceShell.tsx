"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { House, LogOut, UserRound } from "lucide-react";
import { ReactNode } from "react";
import { useState } from "react";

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

const adminNavigation = [
	{ label: "Overview", href: "/admin/dashboard" },
	{ label: "Users", href: "/admin/users" },
	{ label: "Properties", href: "/admin/houses" },
	{ label: "Rentals", href: "/admin/rentals" },
	{ label: "Activity log", href: "/admin/activity-logs" },
	{ label: "Database security", href: "/admin/database-security" },
	{ label: "Backup", href: "/admin/backup" },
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
	const [signOutOpen, setSignOutOpen] = useState(false);

	const userName = session?.user?.name || "Maya Putri";
	const initials = userName
		.split(" ")
		.filter(Boolean)
		.slice(0, 2)
		.map((word) => word.charAt(0).toUpperCase())
		.join("");

	return (
		<div className="min-h-screen bg-[#f5f4f8] text-slate-950">
			<header className="border-b border-slate-200 bg-white">
				<div className="mx-auto flex min-h-[76px] max-w-[1440px] items-center gap-5 px-5 sm:px-8">
					<Link
						href="/admin/users"
						className="flex shrink-0 items-center gap-3"
						aria-label="RentHouse admin workspace"
					>
						<span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
							<House className="h-5 w-5" />
						</span>
						<span className="text-2xl font-bold tracking-tight">
							RentHouse
						</span>
					</Link>

					<span className="hidden rounded-full bg-slate-100 px-5 py-3 text-sm font-semibold sm:inline-flex">
						ADMIN WORKSPACE
					</span>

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
								<DropdownMenuItem
									onClick={() => {
										setSignOutOpen(false);
									}}
								>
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

				<nav
					aria-label="Admin workspace"
					className="overflow-x-auto border-t border-slate-100"
				>
					<div className="mx-auto flex min-w-max max-w-[1440px] items-center gap-8 px-5 sm:px-8">
						{adminNavigation.map((item) => {
							const isActive = activePath === item.href;

							return (
								<Link
									key={item.href}
									href={item.href}
									aria-current={isActive ? "page" : undefined}
									className={`border-b-2 py-4 text-sm font-semibold transition-colors ${
										isActive
											? "border-blue-600 text-blue-700"
											: "border-transparent text-slate-700 hover:text-blue-700"
									}`}
								>
									{item.label}
								</Link>
							);
						})}
					</div>
				</nav>
			</header>

			<main className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-12">
				{children}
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
