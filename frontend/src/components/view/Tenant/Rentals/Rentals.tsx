"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { KeyRound, MoreHorizontal, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DataTable from "@/src/components/common/DataTable";
import EmptyState from "@/src/components/common/EmptyState";
import RentalStatusBadge from "@/src/components/common/RentalStatusBadge";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import { Rental } from "@/src/types/sewa";
import CancelRentalDialog from "./CancelRentalDialog";
import { COLUMN_RENTAL, RENTAL_CONFIG } from "./Rentals.constant";
import useRentalTable from "./useRentalTable";

const RentalsView = () => {
	const {
		dataRental,
		meta,
		limit,
		search,
		updateQuery,
		isLoadingRental,
		isErrorRental,
		refetchRental,
		cancelTarget,
		openCancel,
		closeCancel,
	} = useRentalTable();

	const config = RENTAL_CONFIG;

	const debounce = useDebounce();
	const router = useRouter();

	const renderCell = (rental: Rental, key: keyof Rental | "actions") => {
		switch (key) {
			case "code":
				return (
					<Link
						href={`${config.detailBase}/${rental.id}`}
						className="font-semibold text-blue-600 hover:text-blue-700"
					>
						{rental.code}
					</Link>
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

			case "status":
				return (
					<div className="space-y-1">
						<RentalStatusBadge status={rental.status} />

						{rental.refundStatus !== "TIDAK_ADA" && (
							<p className="pl-1 text-[11px] text-slate-400">
								{rental.refundStatus === "MENUNGGU"
									? "Refund pending"
									: `Refunded ${formatCurrency(rental.refundAmount)}`}
							</p>
						)}
					</div>
				);

			case "actions":
				return (
					<div className="flex items-center justify-end gap-2">
						{rental.status === "MENUNGGU" && (
							<Button
								variant="ghost"
								size="icon"
								aria-label={`Cancel request ${rental.code}`}
								title="Cancel request"
								onClick={() => openCancel(rental)}
								className="size-9 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"
							>
								<X className="size-4" />
							</Button>
						)}

						<DropdownMenu>
							<DropdownMenuTrigger
								aria-label={`Actions for ${rental.code}`}
								className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
							>
								<MoreHorizontal className="size-4" />
							</DropdownMenuTrigger>

							<DropdownMenuContent align="end" className="w-44">
								<DropdownMenuItem
									onClick={() =>
										router.push(`${config.detailBase}/${rental.id}`)
									}
								>
									View details
								</DropdownMenuItem>

								{rental.status === "MENUNGGU" && (
									<DropdownMenuItem
										variant="destructive"
										onClick={() => openCancel(rental)}
									>
										Cancel request
									</DropdownMenuItem>
								)}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);

			default:
				return String(rental[key] ?? "-");
		}
	};

	return (
		<div className="space-y-8">
			{isErrorRental ? (
				<EmptyState
					icon={KeyRound}
					title="Couldn't load your rentals"
					description="Something went wrong while fetching your rentals. Please try again."
					action={
						<Button variant="outline" onClick={() => refetchRental()}>
							Try again
						</Button>
					}
				/>
			) : (
				<DataTable
					variant="soft"
					data={dataRental}
					columns={COLUMN_RENTAL}
					renderCell={renderCell}
					loading={isLoadingRental}
					search={search}
					onSearch={(value) =>
						debounce(() => {
							updateQuery({
								search: value,
								page: 1,
							});
						}, 500)
					}
					searchPlaceholder={config.searchPlaceholder}
					emptyMessage={config.emptyMessage}
					summary={
						<span className="whitespace-nowrap text-sm text-slate-400">
							{(meta?.totalData ?? 0).toLocaleString("id-ID")} rentals
						</span>
					}
					itemLabel="rentals"
					showLimit={false}
					totalData={meta?.totalData}
					page={meta?.page}
					totalPage={meta?.totalPage}
					limit={limit}
					onPageChange={(page) => updateQuery({ page })}
				/>
			)}

			<CancelRentalDialog rental={cancelTarget} onClose={closeCancel} />
		</div>
	);
};

export default RentalsView;
