"use client";

import Link from "next/link";
import {
	ArrowUpRight,
	ClipboardList,
	Clock3,
	House,
	Plus,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import useOwnerDashboard from "./useOwnerDashboard";

interface StatCardProps {
	label: string;
	value: number;
	href: string;
	icon: LucideIcon;
	loading: boolean;
}

const StatCard = ({
	label,
	value,
	href,
	icon: Icon,
	loading,
}: StatCardProps) => (
	<Link
		href={href}
		className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_14px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]"
	>
		<div className="flex items-center justify-between gap-4">
			<div>
				<p className="text-sm font-medium text-slate-500">{label}</p>
				{loading ? (
					<Skeleton className="mt-3 h-10 w-20" />
				) : (
					<p className="mt-2 text-4xl font-extrabold tracking-tight text-slate-950">
						{value.toLocaleString("id-ID")}
					</p>
				)}
			</div>
			<div className="flex size-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
				<Icon className="size-6" />
			</div>
		</div>
	</Link>
);

const DashboardView = () => {
	const { propertyCount, pendingCount, activeCount, isLoading } =
		useOwnerDashboard();

	const cards = [
		{
			label: "My properties",
			value: propertyCount,
			href: "/owner/houses",
			icon: House,
		},
		{
			label: "New requests",
			value: pendingCount,
			href: "/owner/rentals",
			icon: Clock3,
		},
		{
			label: "Active rentals",
			value: activeCount,
			href: "/owner/rentals",
			icon: ClipboardList,
		},
	];

	return (
		<div className="space-y-8">
			<section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#17191f] via-[#1e2f55] to-[#2158f5] p-8 sm:p-12">
				<div className="pointer-events-none absolute -right-24 -top-32 size-96 rounded-full bg-blue-400/15 blur-3xl" />
				<House
					strokeWidth={0.55}
					className="pointer-events-none absolute -right-8 top-1/2 hidden size-[330px] -translate-y-1/2 text-white/[0.08] md:block"
				/>
				<div className="relative max-w-2xl">
					<p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-200">
						Owner workspace
					</p>
					<h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
						Kembangkan properti dengan lebih mudah.
					</h2>
					<p className="mt-4 max-w-xl text-[15px] leading-7 text-white/75">
						Monitor properties, respond to tenants, and manage rentals
						from one workspace.
					</p>
					<Button
						nativeButton={false}
						render={<Link href="/owner/houses" />}
						className="mt-7 h-12 gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-[#2158f5] hover:bg-blue-50"
					>
						Add property
						<Plus size={17} />
					</Button>
				</div>
			</section>

			<section>
				<div className="mb-5 flex items-end justify-between gap-4">
					<div>
						<h2 className="text-xl font-extrabold tracking-tight text-slate-950">
							Property overview
						</h2>
						<p className="mt-1 text-sm text-slate-500">
							Key statuses for your property operations.
						</p>
					</div>
					<Link
						href="/owner/rentals"
						className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
					>
						View rentals
						<ArrowUpRight size={16} />
					</Link>
				</div>

				<div className="grid gap-5 md:grid-cols-3">
					{cards.map((card) => (
						<StatCard key={card.label} {...card} loading={isLoading} />
					))}
				</div>
			</section>
		</div>
	);
};

export default DashboardView;
