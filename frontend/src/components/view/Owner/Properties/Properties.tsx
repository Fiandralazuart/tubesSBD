"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CreateRumahDTO, IRumah, TipeRumah } from "@/src/types/rumah";
import useOwnerProperties from "./useOwnerProperties";

const empty: CreateRumahDTO = {
	nama_properti: "",
	kota: "",
	alamat: "",
	harga_per_malam: 0,
	tipe: "RUMAH",
	status_publikasi: true,
};

const PropertiesView = () => {
	const { properties, isLoading, create, update, remove } = useOwnerProperties();
	const [open, setOpen] = useState(false);
	const [selected, setSelected] = useState<IRumah | null>(null);
	const [form, setForm] = useState<CreateRumahDTO>(empty);

	const openAdd = () => {
		setSelected(null);
		setForm(empty);
		setOpen(true);
	};

	const openEdit = (property: IRumah) => {
		setSelected(property);
		setForm({
			nama_properti: property.nama_properti,
			kota: property.kota,
			alamat: property.alamat,
			harga_per_malam: Number(property.harga_per_malam),
			tipe: property.tipe,
			status_publikasi: Boolean(property.status_publikasi),
		});
		setOpen(true);
	};

	const submit = () => {
		if (selected) update.mutate({ id: String(selected.id_rumah), payload: form });
		else create.mutate(form);
		setOpen(false);
	};

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div><h1 className="text-3xl font-bold">Properti Saya</h1><p className="text-slate-500">Kelola properti dan publikasi.</p></div>
				<Button onClick={openAdd}><Plus />Tambah properti</Button>
			</div>
			<div className="overflow-hidden rounded-2xl border bg-white">
				<Table><TableHeader><TableRow><TableHead>Properti</TableHead><TableHead>Kota</TableHead><TableHead>Harga/malam</TableHead><TableHead>Status</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader>
					<TableBody>{isLoading ? <TableRow><TableCell colSpan={5}>Memuat...</TableCell></TableRow> : properties.map((p) => (
						<TableRow key={p.id_rumah}><TableCell>{p.nama_properti}</TableCell><TableCell>{p.kota}</TableCell><TableCell>Rp{Number(p.harga_per_malam).toLocaleString("id-ID")}</TableCell><TableCell>{p.status_publikasi ? "Dipublikasi" : "Draft"}</TableCell><TableCell className="flex gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(p)}>Edit</Button><Button size="sm" variant="destructive" onClick={() => window.confirm("Hapus properti?") && remove.mutate(String(p.id_rumah))}>Hapus</Button></TableCell></TableRow>
					))}</TableBody>
				</Table>
			</div>
			<Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>{selected ? "Edit properti" : "Tambah properti"}</DialogTitle></DialogHeader>
				<div className="grid gap-4"><Label>Nama<Input value={form.nama_properti} onChange={(e) => setForm({ ...form, nama_properti: e.target.value })} /></Label><Label>Kota<Input value={form.kota} onChange={(e) => setForm({ ...form, kota: e.target.value })} /></Label><Label>Alamat<Input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} /></Label><Label>Harga<Input type="number" value={form.harga_per_malam} onChange={(e) => setForm({ ...form, harga_per_malam: Number(e.target.value) })} /></Label><Label>Tipe<select className="h-9 rounded-md border px-3" value={form.tipe} onChange={(e) => setForm({ ...form, tipe: e.target.value as TipeRumah })}><option>RUMAH</option><option>VILA</option><option>APARTEMEN</option><option>PAVILIUN</option></select></Label><Label><input type="checkbox" checked={form.status_publikasi} onChange={(e) => setForm({ ...form, status_publikasi: e.target.checked })} /> Publikasikan</Label></div>
				<DialogFooter><Button onClick={submit} disabled={create.isPending || update.isPending}>Simpan</Button></DialogFooter>
			</DialogContent></Dialog>
		</div>
	);
};

export default PropertiesView;
