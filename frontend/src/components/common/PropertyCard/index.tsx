import Link from "next/link";
import { ChevronRight, House, MapPin } from "lucide-react";

import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/src/lib/format";
import { Property } from "@/src/types/rumah";
import PropertyImage, { PROPERTY_TYPE_LABEL } from "./PropertyImage";

interface Props {
	property: Property;
}

const PropertyCard = ({ property }: Props) => {
	return (
		<Link
			href={`/tenant/explore/${property.id}`}
			className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_2px_14px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.09)]"
		>
			<div className="relative aspect-[16/10] overflow-hidden">
				<PropertyImage
					type={property.type}
					className="transition-transform duration-500 group-hover:scale-105"
				/>

				<span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
					<span className="size-1.5 rounded-full bg-emerald-500" />
					Available
				</span>
			</div>

			<div className="flex flex-1 flex-col px-5 pb-5 pt-4">
				<p className="text-xs font-bold uppercase tracking-wide text-blue-600">
					{PROPERTY_TYPE_LABEL[property.type]}
				</p>

				<h3 className="mt-1.5 line-clamp-1 font-(family-name:--font-manrope) text-xl font-extrabold tracking-tight text-slate-900">
					{property.name}
				</h3>

				<p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
					<MapPin size={15} className="shrink-0 text-slate-400" />
					<span className="truncate">{property.city}</span>
				</p>

				<p className="mt-2 flex items-center gap-1.5 text-[13px] text-slate-400">
					<House size={15} className="shrink-0" />
					<span className="truncate">{property.address}</span>
				</p>

				<div className="mt-auto flex items-center justify-between border-t border-slate-100 pt-4">
					<p>
						<span className="font-(family-name:--font-manrope) text-lg font-extrabold text-slate-900">
							{formatCurrency(property.pricePerNight)}
						</span>{" "}
						<span className="text-xs text-slate-400">/night</span>
					</p>

					<ChevronRight
						size={18}
						className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600"
					/>
				</div>
			</div>
		</Link>
	);
};

export const PropertyCardSkeleton = () => (
	<div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
		<Skeleton className="aspect-[16/10] w-full rounded-none" />

		<div className="space-y-3 p-5">
			<Skeleton className="h-3 w-16" />
			<Skeleton className="h-6 w-3/4" />
			<Skeleton className="h-4 w-1/2" />
			<Skeleton className="mt-6 h-6 w-2/5" />
		</div>
	</div>
);

export default PropertyCard;
