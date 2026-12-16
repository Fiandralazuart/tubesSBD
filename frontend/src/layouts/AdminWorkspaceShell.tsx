"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House } from "lucide-react";
import { ReactNode } from "react";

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
		</div>
	);
}
