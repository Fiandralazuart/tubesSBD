"use client";

import Link from "next/link";
import {
	ArrowUpRight,
	ChevronRight,
	Clock,
	House,
	KeyRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/src/components/common/EmptyState";
import PropertyCard, {
	PropertyCardSkeleton,
} from "@/src/components/common/PropertyCard";
import { formatCurrency } from "@/src/lib/format";
import useDashboard from "./useDashboard";

interface StatCardProps {
	href: string;
	icon: LucideIcon;
	iconClassName: string;
	label: string;
	value: number;
	caption: string;
	loading: boolean;
}

const StatCard = ({
	href,
	icon: Icon,
	iconClassName,
	label,
	value,
	caption,
	loading,
}: StatCardProps) => (
	<Link
		href={href}
		className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_14px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.08)]"
	>
		<div
			className={`flex size-12 items-center justify-center rounded-xl ${iconClassName}`}
		>
			<Icon size={22} />
		</div>

		<p className="mt-6 text-sm font-medium text-slate-500">{label}</p>

		<div className="mt-1.5 flex items-center justify-between gap-3">
			{loading ? (
				<Skeleton className="h-10 w-20" />
			) : (
				<p className="font-(family-name:--font-manrope) text-4xl font-extrabold tracking-tight text-slate-900">
					{value.toLocaleString("id-ID")}
				</p>
			)}
		</div>

		<p className="mt-2 text-xs text-slate-400">{caption}</p>
	</Link>
);

const DashboardView = () => {
	const {
		featuredProperty,
		recommended,
		stats,
		isLoadingProperty,
		isLoadingRental,
		isErrorProperty,
		refetchProperty,
	} = useDashboard();

	return (
		<div className="space-y-10">
			{/* HERO */}
			<section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-[#13302c] to-[#1d5242] p-8 sm:p-12">
				<div className="pointer-events-none absolute -right-20 -top-24 size-96 rounded-full bg-emerald-400/10 blur-3xl" />
				<div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-cyan-400/10 blur-3xl" />

				<House
					strokeWidth={0.6}
					className="pointer-events-none absolute -right-6 top-1/2 hidden size-[360px] -translate-y-1/2 text-white/[0.06] md:block"
				/>

				<div className="relative flex min-h-[260px] flex-col justify-between gap-10">
					<div className="max-w-xl">
						<p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan-300">
							{featuredProperty
								? `Featured in ${featuredProperty.city}`
								: "Featured"}
						</p>

						<h2 className="mt-4 font-(family-name:--font-manrope) text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
							A home that feels like your own.
						</h2>

						<p className="mt-4 max-w-lg text-[15px] leading-7 text-white/80">
							Explore curated, verified properties with clear pricing and
							flexible rental periods.
						</p>

						<Button
							nativeButton={false}
							render={<Link href="/tenant/explore" />}
							className="mt-7 h-12 gap-2 rounded-xl bg-blue-600 px-6 text-[15px] font-semibold text-white hover:bg-blue-700"
						>
							Explore properties
							<ArrowUpRight size={17} />
						</Button>
					</div>

					{featuredProperty && (
						<Link
							href={`/tenant/explore/${featuredProperty.id}`}
							className="group flex w-full items-center justify-between gap-6 self-end rounded-2xl border border-white/15 bg-white/10 px-5 py-4 backdrop-blur transition-colors hover:bg-white/15 sm:w-auto sm:min-w-72"
						>
							<div className="min-w-0">
								<p className="truncate text-sm font-semibold text-white">
									{featuredProperty.name}
								</p>
								<p className="mt-0.5 text-xs text-white/70">
									{formatCurrency(featuredProperty.pricePerNight)} /night
								</p>
							</div>

							<ChevronRight
								size={18}
								className="shrink-0 text-white/70 transition-transform group-hover:translate-x-0.5"
							/>
						</Link>
					)}
				</div>
			</section>

			{/* STATS */}
			<section className="grid gap-5 md:grid-cols-3">
				<StatCard
					href="/tenant/explore"
					icon={House}
					iconClassName="bg-blue-50 text-blue-600"
					label="Available properties"
					value={stats.availableProperties}
					caption="Published and ready to rent"
					loading={isLoadingProperty}
				/>

				<StatCard
					href="/tenant/history"
					icon={KeyRound}
					iconClassName="bg-cyan-50 text-cyan-600"
					label="Active rentals"
					value={stats.activeRentals}
					caption="Approved or currently ongoing"
					loading={isLoadingRental}
				/>

				<StatCard
					href="/tenant/history"
					icon={Clock}
					iconClassName="bg-amber-50 text-amber-600"
					label="Pending requests"
					value={stats.pendingRequests}
					caption="Waiting for owner approval"
					loading={isLoadingRental}
				/>
			</section>

			{/* RECOMMENDED */}
			<section>
				<div className="mb-5 flex items-end justify-between gap-4">
					<div>
						<h2 className="font-(family-name:--font-manrope) text-xl font-extrabold tracking-tight text-slate-900">
							Recommended for you
						</h2>

						<p className="mt-1 text-sm text-slate-400">
							Newly listed properties you might like
						</p>
					</div>

					<Link
						href="/tenant/explore"
						className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
					>
						View all
						<ChevronRight size={16} />
					</Link>
				</div>

				{isLoadingProperty ? (
					<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
						{Array.from({ length: 3 }, (_, i) => (
							<PropertyCardSkeleton key={i} />
						))}
					</div>
				) : isErrorProperty ? (
					<EmptyState
						icon={House}
						title="Couldn't load properties"
						description="Something went wrong while fetching properties. Please try again."
						action={
							<Button variant="outline" onClick={() => refetchProperty()}>
								Try again
							</Button>
						}
					/>
				) : recommended.length === 0 ? (
					<EmptyState
						icon={House}
						title="No properties yet"
						description="Published properties will show up here as soon as they are available."
					/>
				) : (
					<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
						{recommended.map((property) => (
							<PropertyCard key={property.id} property={property} />
						))}
					</div>
				)}
			</section>
		</div>
	);
};

export default DashboardView;
