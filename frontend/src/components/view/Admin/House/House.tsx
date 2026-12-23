"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency } from "@/src/lib/format";

import useAdminProperties, { AdminProperty } from "./useAdminProperties";
import EditPropertyModal from "./editHouseModal";
import DeletePropertyModal from "./deleteHouseModal";
import { Badge } from "@/components/ui/badge";
import { Building2, CheckCircle2, FileEdit, MapPin, Pencil, Trash2, UserRound } from "lucide-react";

const columns: Column<AdminProperty>[] = [
	{ key: "nama_properti", title: "Nama" },
	{ key: "id_pengguna", title: "Owner ID" },
	{ key: "kota", title: "Kota" },
	{ key: "harga_per_malam", title: "Harga" },
	{ key: "status_publikasi", title: "Status" },
	{ key: "actions", title: "Aksi", className: "text-right" },
];

const PropertiesView = () => {
	const {
		properties,
		meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading,
		remove,
		update,
	} = useAdminProperties();

	const debounce = useDebounce();

	const [selectedProperty, setSelectedProperty] =
		useState<AdminProperty | null>(null);

	const [openEditModal, setOpenEditModal] = useState(false);
	const [openDeleteModal, setOpenDeleteModal] = useState(false);

	const handleEditProperty = (property: AdminProperty) => {
		setSelectedProperty(property);
		setOpenEditModal(true);
	};

	const handleDeleteProperty = (property: AdminProperty) => {
		setSelectedProperty(property);
		setOpenDeleteModal(true);
	};

	const confirmEditProperty = (status_publikasi: boolean) => {
		if (!selectedProperty) return;

		update.mutate(
			{
				id: selectedProperty.id,
				payload: {
					status_publikasi,
				},
			},
			{
				onSuccess: () => {
					setOpenEditModal(false);
					setSelectedProperty(null);
				},
			},
		);
	};

	const confirmDeleteProperty = () => {
		if (!selectedProperty) return;

		remove.mutate(selectedProperty.id, {
			onSuccess: () => {
				setOpenDeleteModal(false);
				setSelectedProperty(null);
			},
		});
	};

	const renderCell = (
		property: AdminProperty,
		key: keyof AdminProperty | "actions",
	) => {
		switch (key) {
			case "nama_properti":
				return (
					<div className="flex items-center gap-3 min-w-[180px]">
						<div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
							<Building2 className="h-5 w-5" />
						</div>

						<div className="min-w-0">
							<p className="truncate font-medium text-foreground">
								{property.nama_properti}
							</p>
							<p className="text-xs text-muted-foreground">ID: {property.id}</p>
						</div>
					</div>
				);

			case "id_pengguna":
				return (
					<div className="flex items-center gap-2">
						<UserRound className="h-4 w-4 text-muted-foreground" />
						<span className="text-sm font-medium">{property.id_pengguna}</span>
					</div>
				);

			case "kota":
				return (
					<div className="flex items-center gap-2">
						<MapPin className="h-4 w-4 text-muted-foreground" />
						<span className="text-sm">{property.kota || "-"}</span>
					</div>
				);

			case "harga_per_malam":
				return (
					<div className="min-w-[120px]">
						<p className="font-semibold text-foreground">
							{formatCurrency(Number(property.harga_per_malam))}
						</p>
						<p className="text-xs text-muted-foreground">per malam</p>
					</div>
				);

			case "status_publikasi":
				return property.status_publikasi ? (
					<Badge className="gap-1 border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-50">
						<CheckCircle2 className="h-3 w-3" />
						Published
					</Badge>
				) : (
					<Badge
						variant="secondary"
						className="gap-1 border border-slate-200 bg-slate-100 text-slate-600"
					>
						<FileEdit className="h-3 w-3" />
						Draft
					</Badge>
				);

			case "actions":
				return (
					<div className="flex justify-end gap-2">
						<Button
							size="sm"
							variant="outline"
							className="h-8 gap-1.5 border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700"
							onClick={() => handleEditProperty(property)}
						>
							<Pencil className="h-3.5 w-3.5" />
							Edit
						</Button>

						<Button
							size="sm"
							variant="outline"
							className="h-8 gap-1.5 border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
							onClick={() => handleDeleteProperty(property)}
						>
							<Trash2 className="h-3.5 w-3.5" />
							Hapus
						</Button>
					</div>
				);

			default:
				return String(property[key] ?? "-");
		}
	};
	return (
		<>
			<DataTable
				title="Property directory"
				description="Browse and manage properties across RentHouse."
				data={properties}
				columns={columns}
				renderCell={renderCell}
				loading={isLoading}
				search={search}
				searchPlaceholder="Search properties..."
				onSearch={(value) =>
					debounce(
						() =>
							updateQuery({
								search: value,
								page: 1,
							}),
						500,
					)
				}
				totalData={meta?.totalData}
				page={meta?.page ?? page}
				totalPage={meta?.totalPage ?? 1}
				limit={limit}
				onLimitChange={(value) =>
					updateQuery({
						limit: value,
						page: 1,
					})
				}
				onPageChange={(nextPage) =>
					updateQuery({
						page: nextPage,
					})
				}
				itemLabel="properties"
			/>

			<EditPropertyModal
				open={openEditModal}
				onOpenChange={setOpenEditModal}
				property={selectedProperty}
				isPending={update.isPending}
				onSubmit={confirmEditProperty}
			/>

			<DeletePropertyModal
				open={openDeleteModal}
				onOpenChange={setOpenDeleteModal}
				propertyName={selectedProperty?.nama_properti ?? ""}
				isPending={remove.isPending}
				onConfirm={confirmDeleteProperty}
			/>
		</>
	);
};

export default PropertiesView;
