"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import {
	ArrowLeft,
	Ban,
	CalendarDays,
	Check,
	KeyRound,
	MapPin,
	Moon,
	Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import EmptyState from "@/src/components/common/EmptyState";
import RentalStatusBadge from "@/src/components/common/RentalStatusBadge";
import { getErrorStatus } from "@/src/lib/error";
import {
	formatCurrency,
	formatDate,
	formatDateRange,
	formatTime,
} from "@/src/lib/format";
import sewaServices from "@/src/services/sewa.service";
import { ISewa, Rental, rentalCode, StatusSewa } from "@/src/types/sewa";
import CancelRentalDialog from "../Rentals/CancelRentalDialog";

interface Props {
	id: string;
}

const BACK = { href: "/tenant/history", label: "Back to rental history" };

const STEPS: { status: StatusSewa; label: string }[] = [
	{ status: "MENUNGGU", label: "Requested" },
	{ status: "DISETUJUI", label: "Approved" },
	{ status: "BERLANGSUNG", label: "Ongoing" },
	{ status: "SELESAI", label: "Completed" },
];

const InfoItem = ({
	icon: Icon,
	label,
	value,
}: {
	icon: LucideIcon;
	label: string;
	value: string;
}) => (
	<div className="flex items-start gap-4">
		<div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
			<Icon size={20} />
		</div>

		<div className="min-w-0">
			<p className="text-xs font-medium text-slate-400">{label}</p>
			<p className="mt-1 font-semibold text-slate-900">{value}</p>
		</div>
	</div>
);

const RentalDetailView = ({ id }: Props) => {
	const getData = async (): Promise<Rental> => {
		const result = await sewaServices.getOneSewa(id);

		const sewa = result.data.data as ISewa;

		return {
			id: String(sewa.id_sewa),
			code: rentalCode(sewa.id_sewa),
			propertyId: String(sewa.id_rumah),
			propertyName: sewa.nama_properti ?? "-",
			city: sewa.kota ?? "-",
			tenantName: sewa.nama_penyewa ?? "-",
			startDate: sewa.tanggal_mulai,
			endDate: sewa.tanggal_selesai,
			nights: Number(sewa.jumlah_malam),
			total: Number(sewa.total_harga),
			status: sewa.status_sewa,
			refundStatus: sewa.status_pengembalian,
			refundAmount: Number(sewa.jumlah_pengembalian),
			cancelReason: sewa.alasan_pembatalan,
			createdAt: sewa.dibuat_pada,
		};
	};

	const {
		data: rental,
		isLoading,
		error,
		refetch,
	} = useQuery({
		queryKey: ["rental", "detail", id],
		queryFn: getData,
		enabled: Boolean(id),
		retry: false,
	});
	const [cancelOpen, setCancelOpen] = useState(false);

	const back = BACK;

	const backLink = (
		<Link
			href={back.href}
			className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
		>
			<ArrowLeft size={16} />
			{back.label}
		</Link>
	);

	if (isLoading) {
		return (
			<div className="space-y-8">
				{backLink}
				<Skeleton className="h-28 w-full rounded-2xl" />
				<Skeleton className="h-64 w-full rounded-2xl" />
			</div>
		);
	}

	if (!rental) {
		const notFound = getErrorStatus(error) === 404;

		return (
			<div className="space-y-8">
				{backLink}

				<EmptyState
					icon={KeyRound}
					title={notFound ? "Rental not found" : "Couldn't load rental"}
					description={
						notFound
							? "This rental doesn't exist or doesn't belong to your account."
							: "Something went wrong while fetching this rental. Please try again."
					}
					action={
						notFound ? (
							<Button
								nativeButton={false}
								render={<Link href={back.href} />}
								className="bg-blue-600 text-white hover:bg-blue-700"
							>
								{back.label}
							</Button>
						) : (
							<Button variant="outline" onClick={() => refetch()}>
								Try again
							</Button>
						)
					}
				/>
			</div>
		);
	}

	const cancelled = rental.status === "DIBATALKAN";
	const currentStep = STEPS.findIndex((step) => step.status === rental.status);

	return (
		<div className="space-y-8">
			{backLink}

			{/* HEADER */}
			<div className="flex flex-col gap-5 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_2px_14px_rgba(15,23,42,0.04)] sm:flex-row sm:items-center sm:justify-between sm:p-8">
				<div>
					<p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-600">
						{rental.code}
					</p>

					<h1 className="mt-2 font-(family-name:--font-manrope) text-3xl font-extrabold tracking-tight text-slate-900">
						{rental.propertyName}
					</h1>

					<p className="mt-2 text-sm text-slate-500">
						Requested on {formatDate(rental.createdAt)} at{" "}
						{formatTime(rental.createdAt)}
					</p>
				</div>

				<div className="flex flex-col items-start gap-3 sm:items-end">
					<RentalStatusBadge status={rental.status} className="px-4 py-1.5" />

					{rental.status === "MENUNGGU" && (
						<Button
							variant="destructive"
							onClick={() => setCancelOpen(true)}
							className="h-10 gap-2 rounded-xl px-4"
						>
							<Ban className="size-4" />
							Cancel request
						</Button>
					)}
				</div>
			</div>

			<div className="grid gap-6 lg:grid-cols-[1fr_360px]">
				<div className="space-y-6">
					{/* PROGRESS */}
					<section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
						<h2 className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
							Rental progress
						</h2>

						{cancelled ? (
							<div className="mt-6 flex items-start gap-4 rounded-xl bg-slate-50 p-5">
								<div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-600">
									<Ban size={18} />
								</div>

								<div>
									<p className="font-semibold text-slate-900">
										This rental was cancelled
									</p>

									<p className="mt-1 text-sm text-slate-500">
										{rental.cancelReason
											? `Reason: ${rental.cancelReason}`
											: "No cancellation reason was provided."}
									</p>
								</div>
							</div>
						) : (
							<ol className="mt-7 grid grid-cols-4 gap-2">
								{STEPS.map((step, index) => {
									const done = index <= currentStep;

									return (
										<li key={step.status} className="relative text-center">
											{index > 0 && (
												<span
													className={cn(
														"absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2",
														done ? "bg-blue-600" : "bg-slate-200",
													)}
												/>
											)}

											<span
												className={cn(
													"relative mx-auto flex size-8 items-center justify-center rounded-full text-xs font-bold",
													done
														? "bg-blue-600 text-white"
														: "bg-slate-200 text-slate-500",
												)}
											>
												{done ? <Check size={15} /> : index + 1}
											</span>

											<span
												className={cn(
													"mt-2 block text-xs font-medium",
													done ? "text-slate-900" : "text-slate-400",
												)}
											>
												{step.label}
											</span>
										</li>
									);
								})}
							</ol>
						)}
					</section>

					{/* DETAILS */}
					<section className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
						<h2 className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
							Rental details
						</h2>

						<div className="mt-6 grid gap-6 sm:grid-cols-2">
							<InfoItem
								icon={MapPin}
								label="Location"
								value={rental.city}
							/>
							<InfoItem
								icon={CalendarDays}
								label="Rental period"
								value={formatDateRange(rental.startDate, rental.endDate)}
							/>
							<InfoItem
								icon={Moon}
								label="Duration"
								value={`${rental.nights} ${rental.nights > 1 ? "nights" : "night"}`}
							/>
							<InfoItem
								icon={Wallet}
								label="Total price"
								value={formatCurrency(rental.total)}
							/>
						</div>

						<div className="mt-8 border-t border-slate-100 pt-6">
							<Button
								variant="outline"
								nativeButton={false}
								render={<Link href={`/tenant/explore/${rental.propertyId}`} />}
								className="rounded-xl"
							>
								View property
							</Button>
						</div>
					</section>
				</div>

				{/* SUMMARY */}
				<aside className="h-fit rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8">
					<h2 className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
						Payment summary
					</h2>

					<dl className="mt-6 space-y-4 text-sm">
						<div className="flex justify-between gap-4">
							<dt className="text-slate-500">Rental ID</dt>
							<dd className="font-semibold text-slate-900">{rental.code}</dd>
						</div>

						<div className="flex justify-between gap-4">
							<dt className="text-slate-500">Nights</dt>
							<dd className="font-semibold text-slate-900">{rental.nights}</dd>
						</div>

						<div className="flex justify-between gap-4 border-t border-slate-100 pt-4 text-base">
							<dt className="font-semibold text-slate-900">Total</dt>
							<dd className="font-bold text-slate-900">
								{formatCurrency(rental.total)}
							</dd>
						</div>

						<div className="flex justify-between gap-4 border-t border-slate-100 pt-4">
							<dt className="text-slate-500">Refund status</dt>
							<dd className="font-semibold text-slate-900">
								{rental.refundStatus === "TIDAK_ADA"
									? "No refund"
									: rental.refundStatus === "MENUNGGU"
										? "Pending"
										: "Refunded"}
							</dd>
						</div>

						{rental.refundStatus !== "TIDAK_ADA" && (
							<div className="flex justify-between gap-4">
								<dt className="text-slate-500">Refund amount</dt>
								<dd className="font-semibold text-slate-900">
									{formatCurrency(rental.refundAmount)}
								</dd>
							</div>
						)}
					</dl>
				</aside>
			</div>

			<CancelRentalDialog
				rental={cancelOpen ? rental : null}
				onClose={() => setCancelOpen(false)}
			/>
		</div>
	);
};

export default RentalDetailView;
