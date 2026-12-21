"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import RentalStatusBadge from "@/src/components/common/RentalStatusBadge";
import { StatusSewa } from "@/src/types/sewa";
import useOwnerRentals from "./useOwnerRentals";

const RentalsView = () => {
	const { rentals, isLoading, update } = useOwnerRentals();

	const changeStatus = (id: string, status: StatusSewa) => {
		const reason = status === "DIBATALKAN" ? window.prompt("Rejection reason") : undefined;
		if (status === "DIBATALKAN" && !reason) return;
		update.mutate({ id, status, reason: reason ?? undefined });
	};

	return (
		<div className="space-y-6">
			<div><h1 className="text-3xl font-bold">Rental Requests</h1><p className="text-slate-500">Approve or manage your property rentals.</p></div>
			<div className="overflow-hidden rounded-2xl border bg-white">
				<Table><TableHeader><TableRow><TableHead>Tenant</TableHead><TableHead>Property</TableHead><TableHead>Period</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
					<TableBody>{isLoading ? <TableRow><TableCell colSpan={5}>Loading...</TableCell></TableRow> : rentals.map((r) => (
						<TableRow key={r.id_sewa}><TableCell>{r.nama_penyewa ?? "-"}</TableCell><TableCell>{r.nama_properti ?? "-"}</TableCell><TableCell>{r.tanggal_mulai} - {r.tanggal_selesai}</TableCell><TableCell><RentalStatusBadge status={r.status_sewa} /></TableCell><TableCell className="flex gap-2">
							{r.status_sewa === "MENUNGGU" && <><Button size="sm" onClick={() => changeStatus(String(r.id_sewa), "DISETUJUI")}>Approve</Button><Button size="sm" variant="destructive" onClick={() => changeStatus(String(r.id_sewa), "DIBATALKAN")}>Reject</Button></>}
							{r.status_sewa === "DISETUJUI" && <Button size="sm" onClick={() => changeStatus(String(r.id_sewa), "BERLANGSUNG")}>Start</Button>}
							{r.status_sewa === "BERLANGSUNG" && <Button size="sm" onClick={() => changeStatus(String(r.id_sewa), "SELESAI")}>Complete</Button>}
						</TableCell></TableRow>
					))}</TableBody>
				</Table>
			</div>
		</div>
	);
};

export default RentalsView;
