"use client";

import { House, MoreHorizontal } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import DataTable from "@/src/components/common/DataTable";
import EmptyState from "@/src/components/common/EmptyState";
import { PROPERTY_TYPE_LABEL } from "@/src/components/common/PropertyCard/PropertyImage";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency } from "@/src/lib/format";
import { OwnerProperty } from "../owner.types";
import DeleteHouseDialog from "./DeleteHouseDialog";
import HouseFormDialog from "./HouseFormDialog";
import { COLUMN_HOUSE } from "./Houses.constant";
import useHouses from "./useHouses";

const HousesView = () => {
	const {
		dataProperty,
		meta,
		limit,
		search,
		updateQuery,
		isLoading,
		isError,
		refetch,
		togglePublish,
		isPublishing,
		formTarget,
		setFormTarget,
		deleteTarget,
		setDeleteTarget,
		afterDelete,
	} = useHouses();

	const debounce = useDebounce();

	const renderCell = (
		property: OwnerProperty,
		key: keyof OwnerProperty | "actions",
	) => {
		switch (key) {
			case "name":
				return (
					<div className="max-w-xs">
						<p className="truncate font-medium text-slate-900">
							{property.name}
						</p>
						<p className="truncate text-sm text-muted-foreground">
							{property.address}
						</p>
					</div>
				);

			case "type":
				return PROPERTY_TYPE_LABEL[property.type];

			case "pricePerNight":
				return formatCurrency(property.pricePerNight);

			case "isPublished":
				return (
					<Badge
						variant="outline"
						className={
							property.isPublished
								? "border-blue-200 bg-blue-50 text-blue-700"
								: "border-slate-200 bg-slate-50 text-slate-700"
						}
					>
						{property.isPublished ? "Published" : "Draft"}
					</Badge>
				);

			case "actions":
				return (
					<div className="flex justify-end">
						<DropdownMenu>
							<DropdownMenuTrigger
								aria-label={`Actions for ${property.name}`}
								className="inline-flex size-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
							>
								<MoreHorizontal className="size-4" />
							</DropdownMenuTrigger>

							<DropdownMenuContent align="end" className="w-44">
								<DropdownMenuItem onClick={() => setFormTarget(property)}>
									Edit
								</DropdownMenuItem>
								<DropdownMenuItem
									disabled={isPublishing}
									onClick={() => togglePublish(property)}
								>
									{property.isPublished ? "Unpublish" : "Publish"}
								</DropdownMenuItem>
								<DropdownMenuItem
									variant="destructive"
									onClick={() => setDeleteTarget(property)}
								>
									Delete
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				);

			default:
				return String(property[key] ?? "-");
		}
	};

	return (
		<div className="space-y-8">
			{isError ? (
				<EmptyState
					icon={House}
					title="Couldn't load your properties"
					description="Something went wrong while fetching your properties. Please try again."
					action={
						<Button variant="outline" onClick={() => refetch()}>
							Try again
						</Button>
					}
				/>
			) : (
				<DataTable
					title="Property list"
					description="All homes registered under your account."
					data={dataProperty}
					columns={COLUMN_HOUSE}
					renderCell={renderCell}
					loading={isLoading}
					search={search}
					onSearch={(value) =>
						debounce(() => {
							updateQuery({ search: value, page: 1 });
						}, 500)
					}
					searchPlaceholder="Search by name, city, or address..."
					emptyMessage={
						search
							? "No properties match your search."
							: "You haven't added any properties yet."
					}
					addLabel="Add property"
					onAdd={() => setFormTarget("new")}
					itemLabel="properties"
					totalData={meta?.totalData}
					page={meta?.page}
					totalPage={meta?.totalPage}
					limit={limit}
					onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
					onPageChange={(page) => updateQuery({ page })}
				/>
			)}

			<HouseFormDialog
				target={formTarget}
				onClose={() => setFormTarget(null)}
			/>

			<DeleteHouseDialog
				property={deleteTarget}
				onClose={() => setDeleteTarget(null)}
				onDeleted={afterDelete}
			/>
		</div>
	);
};

export default HousesView;
