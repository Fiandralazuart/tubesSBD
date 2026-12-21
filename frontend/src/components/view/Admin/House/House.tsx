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
		create,
		update,
	} = useAdminProperties();
	const debounce = useDebounce();

	const addProperty = () => {
		const id_pengguna = window.prompt("ID pemilik");
		const nama_properti = window.prompt("Nama properti");
		const kota = window.prompt("Kota");
		const alamat = window.prompt("Alamat");
		const harga = window.prompt("Harga per malam");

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
		const nama_properti = window.prompt("Nama properti", property.nama_properti);
		const harga = window.prompt(
			"Harga per malam",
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
								window.confirm("Hapus properti?") &&
								remove.mutate(property.id)
							}
						>
							Hapus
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
