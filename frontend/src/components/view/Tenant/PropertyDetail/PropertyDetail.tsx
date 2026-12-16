"use client";

import Link from "next/link";
import {
	ArrowLeft,
	CalendarDays,
	Home,
	Loader2,
	MapPin,
	SearchX,
	ShieldCheck,
	Tag,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "@/src/components/common/EmptyState";
import PropertyImage, {
	PROPERTY_TYPE_LABEL,
} from "@/src/components/common/PropertyCard/PropertyImage";
import { formatCurrency, formatDate } from "@/src/lib/format";
import usePropertyDetail from "./usePropertyDetail";

interface Props {
	id: string;
}

const InfoTile = ({
	icon: Icon,
	label,
	value,
}: {
	icon: LucideIcon;
	label: string;
	value: string;
}) => (
	<div className="rounded-2xl border border-slate-200/80 bg-white p-5">
		<div className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
			<Icon size={19} />
		</div>

		<p className="mt-4 text-xs font-medium text-slate-400">{label}</p>
		<p className="mt-1 text-[15px] font-semibold text-slate-900">{value}</p>
	</div>
);

const PropertyDetailView = ({ id }: Props) => {
	const {
		property,
		isLoading,
		isNotFound,
		isError,
		refetch,
		startDate,
		endDate,
		minStart,
		minEnd,
		handleStartChange,
		setEndDate,
		nights,
		total,
		dateError,
		canSubmit,
		isPendingCreate,
		handleSubmit,
	} = usePropertyDetail(id);

	const backLink = (
		<Link
			href="/tenant/explore"
			className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
		>
			<ArrowLeft size={16} />
			Back to explore
		</Link>
	);

	if (isLoading) {
		return (
			<div className="space-y-8">
				{backLink}

				<div className="grid gap-8 lg:grid-cols-[1fr_380px]">
					<div className="space-y-6">
						<Skeleton className="aspect-[16/8] w-full rounded-3xl" />
						<Skeleton className="h-10 w-2/3" />
						<Skeleton className="h-5 w-1/3" />
					</div>

					<Skeleton className="h-96 w-full rounded-2xl" />
				</div>
			</div>
		);
	}

	if (!property) {
		return (
			<div className="space-y-8">
				{backLink}

				<EmptyState
					icon={SearchX}
					title={isNotFound ? "Property not found" : "Couldn't load property"}
					description={
						isNotFound
							? "This property doesn't exist or is no longer available."
							: isError
								? "Something went wrong while fetching this property. Please try again."
								: undefined
					}
					action={
						isNotFound ? (
							<Button
								nativeButton={false}
								render={<Link href="/tenant/explore" />}
								className="bg-blue-600 text-white hover:bg-blue-700"
							>
								Browse properties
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

	return (
		<div className="space-y-8">
			{backLink}

			<div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
				{/* LEFT */}
				<div className="space-y-8">
					<div className="relative aspect-[16/8] overflow-hidden rounded-3xl">
						<PropertyImage type={property.type} />

						<span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-emerald-700 shadow-sm">
							<span className="size-1.5 rounded-full bg-emerald-500" />
							Available
						</span>
					</div>

					<div>
						<p className="text-xs font-bold uppercase tracking-wide text-blue-600">
							{PROPERTY_TYPE_LABEL[property.type]}
						</p>

						<h1 className="mt-2 font-(family-name:--font-manrope) text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
							{property.name}
						</h1>

						<p className="mt-3 flex items-center gap-2 text-slate-500">
							<MapPin size={18} className="text-slate-400" />
							{property.city}
						</p>
					</div>

					<div className="grid gap-4 sm:grid-cols-3">
						<InfoTile
							icon={Home}
							label="Property type"
							value={PROPERTY_TYPE_LABEL[property.type]}
						/>
						<InfoTile
							icon={Tag}
							label="Price per night"
							value={formatCurrency(property.pricePerNight)}
						/>
						<InfoTile
							icon={CalendarDays}
							label="Listed on"
							value={formatDate(property.createdAt)}
						/>
					</div>

					<section className="rounded-2xl border border-slate-200/80 bg-white p-6">
						<h2 className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
							Location
						</h2>

						<p className="mt-3 flex items-start gap-2 text-[15px] leading-7 text-slate-600">
							<MapPin size={18} className="mt-1 shrink-0 text-slate-400" />
							<span>
								{property.address}, {property.city}
							</span>
						</p>
					</section>

					<section className="rounded-2xl border border-slate-200/80 bg-white p-6">
						<h2 className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
							Rental information
						</h2>

						<ul className="mt-4 space-y-3 text-[15px] text-slate-600">
							<li className="flex gap-3">
								<ShieldCheck
									size={18}
									className="mt-1 shrink-0 text-emerald-600"
								/>
								Your request is reviewed and approved by the property owner.
							</li>
							<li className="flex gap-3">
								<ShieldCheck
									size={18}
									className="mt-1 shrink-0 text-emerald-600"
								/>
								The total price is calculated per night for your rental period.
							</li>
							<li className="flex gap-3">
								<ShieldCheck
									size={18}
									className="mt-1 shrink-0 text-emerald-600"
								/>
								You can cancel a request while it is still pending.
							</li>
						</ul>
					</section>
				</div>

				{/* RIGHT: BOOKING */}
				<aside className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.06)] lg:sticky lg:top-6">
					<p>
						<span className="font-(family-name:--font-manrope) text-3xl font-extrabold text-slate-900">
							{formatCurrency(property.pricePerNight)}
						</span>{" "}
						<span className="text-sm text-slate-400">/night</span>
					</p>

					<div className="mt-6 space-y-4">
						<div className="space-y-2">
							<Label
								htmlFor="start-date"
								className="text-sm font-semibold text-slate-700"
							>
								Check-in
							</Label>

							<Input
								id="start-date"
								type="date"
								min={minStart}
								value={startDate}
								onChange={(event) => handleStartChange(event.target.value)}
								className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4"
							/>
						</div>

						<div className="space-y-2">
							<Label
								htmlFor="end-date"
								className="text-sm font-semibold text-slate-700"
							>
								Check-out
							</Label>

							<Input
								id="end-date"
								type="date"
								min={minEnd}
								value={endDate}
								onChange={(event) => setEndDate(event.target.value)}
								className="h-12 rounded-xl border-slate-200 bg-slate-50 px-4"
							/>
						</div>

						{dateError && (
							<p className="text-xs font-medium text-red-500">{dateError}</p>
						)}
					</div>

					{nights > 0 && !dateError && (
						<div className="mt-6 space-y-3 border-t border-slate-100 pt-5 text-sm">
							<div className="flex justify-between text-slate-500">
								<span>
									{formatCurrency(property.pricePerNight)} × {nights}{" "}
									{nights > 1 ? "nights" : "night"}
								</span>
								<span>{formatCurrency(total)}</span>
							</div>

							<div className="flex justify-between text-base font-bold text-slate-900">
								<span>Total</span>
								<span>{formatCurrency(total)}</span>
							</div>
						</div>
					)}

					<Button
						onClick={handleSubmit}
						disabled={!canSubmit || isPendingCreate}
						className="mt-6 h-12 w-full rounded-xl bg-blue-600 text-[15px] font-semibold text-white hover:bg-blue-700"
					>
						{isPendingCreate ? (
							<>
								<Loader2 className="mr-2 size-4 animate-spin" />
								Submitting...
							</>
						) : (
							"Request to rent"
						)}
					</Button>

					<p className="mt-4 text-center text-xs text-slate-400">
						The owner will review your request before it is approved.
					</p>
				</aside>
			</div>
		</div>
	);
};

export default PropertyDetailView;
