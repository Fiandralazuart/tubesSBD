"use client";

import { Search, SearchX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import DataPagination from "@/src/components/common/DataTable/DataPagination";
import EmptyState from "@/src/components/common/EmptyState";
import PropertyCard, {
	PropertyCardSkeleton,
} from "@/src/components/common/PropertyCard";
import useDebounce from "@/src/components/hooks/useDebounce";
import { EXPLORE_PAGE_SIZE } from "./Explore.constant";
import useExplore from "./useExplore";

const ExploreView = () => {
	const {
		dataProperty,
		meta,
		search,
		updateQuery,
		isLoadingProperty,
		isErrorProperty,
		refetchProperty,
	} = useExplore();

	const debounce = useDebounce();

	return (
		<div className="space-y-8">
			{/* SEARCH */}
			<div className="relative rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_2px_14px_rgba(15,23,42,0.04)]">
				<Search className="absolute left-7 top-1/2 size-5 -translate-y-1/2 text-slate-400" />

				<Input
					defaultValue={search}
					onChange={(event) =>
						debounce(() => {
							updateQuery({
								search: event.target.value.trim(),
								page: 1,
							});
						}, 500)
					}
					placeholder="Search by property name or city"
					aria-label="Search properties"
					className="h-12 rounded-xl border-slate-200 bg-white pl-12 text-sm"
				/>
			</div>

			{/* RESULT HEADER */}
			<p className="text-sm text-slate-500">
				<span className="font-bold text-slate-900">
					{isLoadingProperty
						? "…"
						: (meta?.totalData ?? 0).toLocaleString("id-ID")}
				</span>{" "}
				available properties
			</p>

			{/* RESULT */}
			{isLoadingProperty ? (
				<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
					{Array.from({ length: 6 }, (_, i) => (
						<PropertyCardSkeleton key={i} />
					))}
				</div>
			) : isErrorProperty ? (
				<EmptyState
					icon={SearchX}
					title="Couldn't load properties"
					description="Something went wrong while fetching properties. Please try again."
					action={
						<Button variant="outline" onClick={() => refetchProperty()}>
							Try again
						</Button>
					}
				/>
			) : dataProperty.length === 0 ? (
				<EmptyState
					icon={SearchX}
					title="No properties found"
					description={
						search
							? "Try a different keyword to find more homes."
							: "Published properties will show up here as soon as they are available."
					}
				/>
			) : (
				<>
					<div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
						{dataProperty.map((property) => (
							<PropertyCard key={property.id} property={property} />
						))}
					</div>

					{(meta?.totalPage ?? 1) > 1 && (
						<DataPagination
							page={meta?.page ?? 1}
							totalPage={meta?.totalPage ?? 1}
							limit={EXPLORE_PAGE_SIZE}
							onPageChange={(page) => updateQuery({ page })}
							showLimit={false}
							bordered={false}
							activeClassName="border-blue-600 bg-blue-600 text-white hover:bg-blue-700 hover:text-white"
						/>
					)}
				</>
			)}
		</div>
	);
};

export default ExploreView;
