"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useAdminProperties from "./useAdminProperties";

const PropertiesView = () => {
	const { properties, isLoading, remove, create, update } = useAdminProperties();
	const addProperty = () => {
		const id_pengguna = window.prompt("ID pemilik");
		const nama_properti = window.prompt("Nama properti");
		const kota = window.prompt("Kota");
		const alamat = window.prompt("Alamat");
		const harga = window.prompt("Harga per malam");
		if (id_pengguna && nama_properti && kota && alamat && harga) {
			create.mutate({ id_pengguna, nama_properti, kota, alamat, harga_per_malam: Number(harga), tipe: "RUMAH", status_publikasi: true });
		}
	};
	const editProperty = (id: string) => {
		const nama_properti = window.prompt("Nama properti");
		const harga = window.prompt("Harga per malam");
		if (nama_properti || harga) update.mutate({ id, payload: { ...(nama_properti ? { nama_properti } : {}), ...(harga ? { harga_per_malam: Number(harga) } : {}) } });
	};
	return <div className="space-y-6"><div className="flex items-center justify-between"><div><h1 className="text-4xl font-bold">Properties</h1><p className="text-slate-500">Property directory from backend.</p></div><Button onClick={addProperty}>Tambah properti</Button></div><div className="overflow-hidden rounded-2xl border bg-white"><Table><TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>Owner ID</TableHead><TableHead>Kota</TableHead><TableHead>Harga</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader><TableBody>{isLoading ? <TableRow><TableCell colSpan={6}>Memuat...</TableCell></TableRow> : properties.map((p) => <TableRow key={p.id_rumah}><TableCell>{p.nama_properti}</TableCell><TableCell>{p.id_pengguna}</TableCell><TableCell>{p.kota}</TableCell><TableCell>Rp{Number(p.harga_per_malam).toLocaleString("id-ID")}</TableCell><TableCell>{p.status_publikasi ? "Published" : "Draft"}</TableCell><TableCell className="flex gap-2"><Button size="sm" variant="outline" onClick={() => editProperty(String(p.id_rumah))}>Edit</Button><Button size="sm" variant="destructive" onClick={() => window.confirm("Hapus properti?") && remove.mutate(String(p.id_rumah))}>Hapus</Button></TableCell></TableRow>)}</TableBody></Table></div></div>;
};

export default PropertiesView;
