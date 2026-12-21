"use client";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency } from "@/src/lib/format";
import useAdminProperties, {
	AdminProperty,
} from "./useAdminProperties";

const columns: Column<AdminProperty>[] = [
	{ key: "nama_properti", title: "Name" },
	{ key: "id_pengguna", title: "Owner ID" },
	{ key: "kota", title: "City" },
	{ key: "harga_per_malam", title: "Price" },
	{ key: "status_publikasi", title: "Status" },
	{ key: "actions", title: "Actions", className: "text-right" },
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
		create,
		update,
	} = useAdminProperties();
	const debounce = useDebounce();

	const addProperty = () => {
		const id_pengguna = window.prompt("Owner ID");
		const nama_properti = window.prompt("Property name");
		const kota = window.prompt("City");
		const alamat = window.prompt("Address");
		const harga = window.prompt("Price per night");

		if (id_pengguna && nama_properti && kota && alamat && harga) {
			create.mutate({
				id_pengguna,
				nama_properti,
				kota,
				alamat,
				harga_per_malam: Number(harga),
				tipe: "RUMAH",
				status_publikasi: true,
			});
		}
	};

	const editProperty = (property: AdminProperty) => {
		const nama_properti = window.prompt("Property name", property.nama_properti);
		const harga = window.prompt(
			"Price per night",
			String(property.harga_per_malam),
		);

		if (nama_properti || harga) {
			update.mutate({
				id: property.id,
				payload: {
					...(nama_properti ? { nama_properti } : {}),
					...(harga ? { harga_per_malam: Number(harga) } : {}),
				},
			});
		}
	};

	const renderCell = (
		property: AdminProperty,
		key: keyof AdminProperty | "actions",
	) => {
		switch (key) {
			case "harga_per_malam":
				return formatCurrency(Number(property.harga_per_malam));
			case "status_publikasi":
				return property.status_publikasi ? "Published" : "Draft";
			case "actions":
				return (
					<div className="flex justify-end gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => editProperty(property)}
						>
							Edit
						</Button>
						<Button
							size="sm"
							variant="destructive"
							onClick={() =>
								window.confirm("Delete property?") &&
								remove.mutate(property.id)
							}
						>
							Delete
						</Button>
					</div>
				);
			default:
				return String(property[key] ?? "-");
		}
	};

	return (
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
				debounce(() => updateQuery({ search: value, page: 1 }), 500)
			}
			addLabel="Add property"
			onAdd={addProperty}
			totalData={meta?.totalData}
			page={meta?.page ?? page}
			totalPage={meta?.totalPage ?? 1}
			limit={limit}
			onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
			onPageChange={(nextPage) => updateQuery({ page: nextPage })}
			itemLabel="properties"
		/>
	);
};

export default PropertiesView;
