"use client";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import useAdminRentals, { AdminRental } from "./useAdminRentals";

const columns: Column<AdminRental>[] = [
	{ key: "nama_penyewa", title: "Penyewa" },
	{ key: "nama_properti", title: "Properti" },
	{ key: "tanggal_mulai", title: "Periode" },
	{ key: "total_harga", title: "Total" },
	{ key: "status_sewa", title: "Status" },
	{ key: "actions", title: "Aksi", className: "text-right" },
];

const RentalsView = () => {
	const {
		rentals,
		meta,
		page,
		limit,
		search,
		updateQuery,
		isLoading,
		remove,
	} = useAdminRentals();
	const debounce = useDebounce();

	const renderCell = (
		rental: AdminRental,
		key: keyof AdminRental | "actions",
	) => {
		switch (key) {
			case "tanggal_mulai":
				return formatDateRange(rental.tanggal_mulai, rental.tanggal_selesai);
			case "total_harga":
				return formatCurrency(Number(rental.total_harga));
			case "actions":
				return (
					<div className="flex justify-end">
						<Button
							size="sm"
							variant="destructive"
							onClick={() =>
								window.confirm("Hapus sewa?") &&
								remove.mutate(rental.id)
							}
						>
							Hapus
						</Button>
					</div>
				);
			default:
				return String(rental[key] ?? "-");
		}
	};

	return (
		<DataTable
			title="Rental records"
			description="Review all rental records across RentHouse."
			data={rentals}
			columns={columns}
			renderCell={renderCell}
			loading={isLoading}
			search={search}
			searchPlaceholder="Search rentals..."
			onSearch={(value) =>
				debounce(() => updateQuery({ search: value, page: 1 }), 500)
			}
			totalData={meta?.totalData}
			page={meta?.page ?? page}
			totalPage={meta?.totalPage ?? 1}
			limit={limit}
			onLimitChange={(value) => updateQuery({ limit: value, page: 1 })}
			onPageChange={(nextPage) => updateQuery({ page: nextPage })}
			itemLabel="rentals"
		/>
	);
};

export default RentalsView;
