"use client";

import { KeyRound } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import DataTable from "@/src/components/common/DataTable";
import EmptyState from "@/src/components/common/EmptyState";
import RentalStatusBadge from "@/src/components/common/RentalStatusBadge";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import { Rental } from "@/src/types/sewa";
import RentalActionDialog from "./RentalActionDialog";
import {
	ACTIONS_BY_STATUS,
	COLUMN_RENTAL,
	RENTAL_ACTIONS,
	RentalAction,
} from "./Rentals.constant";
import useRentals from "./useRentals";

const ACTION_STYLE: Record<RentalAction, string> = {
	approve: "bg-blue-600 text-white hover:bg-blue-700",
	reject: "bg-red-50 text-red-600 hover:bg-red-100",
	start: "bg-blue-50 text-blue-700 hover:bg-blue-100",
	complete: "bg-teal-50 text-teal-700 hover:bg-teal-100",
};

const RentalsView = () => {
	const {
		dataRental,
		meta,
		limit,
		search,
		updateQuery,
		isLoading,
		isError,
		refetch,
		target,
		openAction,
		closeAction,
	} = useRentals();

	const debounce = useDebounce();

	const renderCell = (rental: Rental, key: keyof Rental | "actions") => {
		switch (key) {
			case "tenantName":
				return (
					<div>
						<p className="font-semibold text-slate-900">{rental.tenantName}</p>
						<p className="text-xs font-semibold text-blue-600">{rental.code}</p>
					</div>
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
					<div className="whitespace-nowrap">
						<p className="text-sm text-slate-500">
							{formatDateRange(rental.startDate, rental.endDate)}
						</p>
						<p className="text-xs text-slate-400">
							{rental.nights} {rental.nights === 1 ? "night" : "nights"}
						</p>
					</div>
				);

			case "total":
				return (
					<span className="whitespace-nowrap font-semibold text-slate-900">
						{formatCurrency(rental.total)}
					</span>
				);

			case "status":
				return (
					<div className="space-y-1">
						<RentalStatusBadge status={rental.status} />

						{rental.cancelReason && rental.status === "DIBATALKAN" && (
							<p
								title={rental.cancelReason}
								className="max-w-40 truncate pl-1 text-[11px] text-slate-400"
							>
								{rental.cancelReason}
							</p>
						)}
					</div>
				);

			case "actions": {
				const actions = ACTIONS_BY_STATUS[rental.status];

				if (actions.length === 0) {
					return <p className="text-sm text-slate-300">—</p>;
				}

				return (
					<div className="flex justify-end gap-2">
						{actions.map((action) => (
							<Button
								key={action}
								size="sm"
								variant="ghost"
								aria-label={`${RENTAL_ACTIONS[action].label} ${rental.code}`}
								className={cn("h-8 rounded-lg px-3", ACTION_STYLE[action])}
								onClick={() => openAction(rental, action)}
							>
								{RENTAL_ACTIONS[action].label}
							</Button>
						))}
					</div>
				);
			}

			default:
				return String(rental[key] ?? "-");
		}
	};

	return (
		<div className="space-y-8">
			{isError ? (
				<EmptyState
					icon={KeyRound}
					title="Couldn't load rental requests"
					description="Something went wrong while fetching rental requests. Please try again."
					action={
						<Button variant="outline" onClick={() => refetch()}>
							Try again
						</Button>
					}
				/>
			) : (
				<DataTable
					title="All requests"
					description="Rental requests for your properties, newest first."
					data={dataRental}
					columns={COLUMN_RENTAL}
					renderCell={renderCell}
					loading={isLoading}
					search={search}
					onSearch={(value) =>
						debounce(() => {
							updateQuery({ search: value, page: 1 });
						}, 500)
					}
					searchPlaceholder="Search by tenant, property, or city..."
					emptyMessage={
						search
							? "No rentals match your search."
							: "No rental requests yet."
					}
					itemLabel="rentals"
					totalData={meta?.totalData}
					page={meta?.page}
					totalPage={meta?.totalPage}
					limit={limit}
					onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
					onPageChange={(page) => updateQuery({ page })}
				/>
			)}

			<RentalActionDialog target={target} onClose={closeAction} />
		</div>
	);
};

export default RentalsView;
