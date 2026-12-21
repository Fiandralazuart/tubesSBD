"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useAdminRentals from "./useAdminRentals";

const RentalsView = () => {
	const { rentals, isLoading, remove } = useAdminRentals();
	return <div className="space-y-6"><div><h1 className="text-4xl font-bold">Rentals</h1><p className="text-slate-500">All rental records from backend.</p></div><div className="overflow-hidden rounded-2xl border bg-white"><Table><TableHeader><TableRow><TableHead>Penyewa</TableHead><TableHead>Properti</TableHead><TableHead>Periode</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader><TableBody>{isLoading ? <TableRow><TableCell colSpan={6}>Memuat...</TableCell></TableRow> : rentals.map((r) => <TableRow key={r.id_sewa}><TableCell>{r.nama_penyewa ?? "-"}</TableCell><TableCell>{r.nama_properti ?? "-"}</TableCell><TableCell>{r.tanggal_mulai} - {r.tanggal_selesai}</TableCell><TableCell>Rp{Number(r.total_harga).toLocaleString("id-ID")}</TableCell><TableCell>{r.status_sewa}</TableCell>	<TableCell><Button size="sm" variant="destructive" onClick={() => window.confirm("Hapus sewa?") && remove.mutate(String(r.id_sewa))}>Hapus</Button></TableCell></TableRow>)}</TableBody></Table></div></div>;
};

export default RentalsView;
