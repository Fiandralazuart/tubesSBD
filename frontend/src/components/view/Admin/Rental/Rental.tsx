"use client";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useDebounce from "@/src/components/hooks/useDebounce";
import { formatCurrency, formatDateRange } from "@/src/lib/format";
import RentalStatusBadge from "@/src/components/common/RentalStatusBadge";
import useAdminRentals, { AdminRental } from "./useAdminRentals";

const columns: Column<AdminRental>[] = [
	{ key: "nama_penyewa", title: "Tenant" },
	{ key: "nama_properti", title: "Property" },
	{ key: "tanggal_mulai", title: "Period" },
	{ key: "total_harga", title: "Total" },
	{ key: "status_sewa", title: "Status" },
	{ key: "actions", title: "Actions", className: "text-right" },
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
			case "status_sewa":
				return <RentalStatusBadge status={rental.status_sewa} />;
			case "actions":
				return (
					<div className="flex justify-end">
						<Button
							size="sm"
							variant="destructive"
							onClick={() =>
								window.confirm("Delete rental?") &&
								remove.mutate(rental.id)
							}
						>
							Delete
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
