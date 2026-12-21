"use client";

import Link from "next/link";
import {
	ClipboardList,
	Clock,
	House,
	KeyRound,
	Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import EmptyState from "@/src/components/common/EmptyState";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import { Rental } from "@/src/types/sewa";
import { COLUMN_PENDING, PENDING_PAGE_SIZE } from "./Dashboard.constant";
import useDashboard from "./useDashboard";

interface StatCardProps {
	label: string;
	value: string;
	href: string;
	icon: LucideIcon;
}

const StatCard = ({ label, value, href, icon: Icon }: StatCardProps) => (
	<Link
		href={href}
		className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
	>
		<div className="flex items-center justify-between gap-3">
			<div>
				<p className="text-sm text-slate-500">{label}</p>
				<p className="mt-2 text-2xl font-bold text-slate-950">{value}</p>
			</div>
			<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
				<Icon className="size-5" />
			</div>
		</div>
	</Link>
);

const DashboardView = () => {
	const {
		stats,
		pendingTable,
		isLoadingProperty,
		isLoadingRental,
		isErrorProperty,
		isErrorRental,
		refetchProperty,
		refetchRental,
	} = useDashboard();

	const renderCell = (rental: Rental, key: keyof Rental | "actions") => {
		switch (key) {
			case "tenantName":
				return (
					<span className="font-semibold text-slate-900">
						{rental.tenantName}
					</span>
				);

			case "propertyName":
				return (
					<div>
						<p className="font-semibold text-slate-900">
							{rental.propertyName}
						</p>
						<p className="text-xs text-slate-400">{rental.city}</p>
					</div>
				);

			case "startDate":
				return (
					<span className="whitespace-nowrap text-sm text-slate-500">
						{formatDateRange(rental.startDate, rental.endDate)}
					</span>
				);

			case "total":
				return (
					<span className="whitespace-nowrap font-semibold text-slate-900">
						{formatCurrency(rental.total)}
					</span>
				);

			case "actions":
				return (
					<Link
						href="/owner/rentals"
						className="text-sm font-semibold text-blue-600 hover:text-blue-700"
					>
						Review
					</Link>
				);

			default:
				return String(rental[key] ?? "-");
		}
	};

	const count = (value: number, isLoading: boolean, isError: boolean) =>
		isLoading || isError ? "-" : value.toLocaleString("id-ID");

	const cards = [
		{
			label: "My properties",
			value: count(stats.totalProperties, isLoadingProperty, isErrorProperty),
			href: "/owner/houses",
			icon: House,
		},
		{
			label: "Pending requests",
			value: count(stats.pendingRequests, isLoadingRental, isErrorRental),
			href: "/owner/rentals",
			icon: Clock,
		},
		{
			label: "Active rentals",
			value: count(stats.activeRentals, isLoadingRental, isErrorRental),
			href: "/owner/rentals",
			icon: KeyRound,
		},
		{
			label: "Completed revenue",
			value:
				isLoadingRental || isErrorRental
					? "-"
					: formatCurrency(stats.completedRevenue),
			href: "/owner/rentals",
			icon: Wallet,
		},
	];

	return (
		<div className="space-y-8">
			<div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
				{cards.map((card) => (
					<StatCard key={card.label} {...card} />
				))}
			</div>

			{(isErrorProperty || isErrorRental) && (
				<EmptyState
					icon={House}
					title="Some data couldn't be loaded"
					description="Something went wrong while fetching your data. Please try again."
					action={
						<Button
							variant="outline"
							onClick={() => {
								refetchProperty();
								refetchRental();
							}}
						>
							Try again
						</Button>
					}
				/>
			)}

			{/* PENDING REQUESTS */}
			{!isErrorRental && (
				<DataTable
					title="Needs your response"
					description="Latest rental requests that are still pending"
					data={pendingTable.data}
					columns={COLUMN_PENDING}
					renderCell={renderCell}
					loading={isLoadingRental}
					search={pendingTable.search}
					onSearch={pendingTable.onSearch}
					searchPlaceholder="Search by tenant or property..."
					emptyMessage={
						pendingTable.search
							? "No requests match your search."
							: "No pending requests."
					}
					itemLabel="requests"
					showLimit={false}
					totalData={pendingTable.totalData}
					page={pendingTable.page}
					totalPage={pendingTable.totalPage}
					limit={PENDING_PAGE_SIZE}
					onPageChange={pendingTable.onPageChange}
				/>
			)}

			<Link
				href="/owner/rentals"
				className="inline-flex items-center gap-2 text-sm font-semibold text-blue-600"
			>
				<ClipboardList className="size-4" />
				View all rental requests
			</Link>
		</div>
	);
};

export default DashboardView;
