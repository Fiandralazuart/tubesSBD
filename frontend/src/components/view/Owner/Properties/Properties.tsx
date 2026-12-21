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
				<div><h1 className="text-3xl font-bold">My Properties</h1><p className="text-slate-500">Manage properties and publishing.</p></div>
				<Button onClick={openAdd}><Plus />Add property</Button>
			</div>
			<div className="overflow-hidden rounded-2xl border bg-white">
				<Table><TableHeader><TableRow><TableHead>Property</TableHead><TableHead>City</TableHead><TableHead>Price/night</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow></TableHeader>
					<TableBody>{isLoading ? <TableRow><TableCell colSpan={5}>Loading...</TableCell></TableRow> : properties.map((p) => (
						<TableRow key={p.id_rumah}><TableCell>{p.nama_properti}</TableCell><TableCell>{p.kota}</TableCell><TableCell>Rp{Number(p.harga_per_malam).toLocaleString("id-ID")}</TableCell><TableCell>{p.status_publikasi ? "Published" : "Draft"}</TableCell><TableCell className="flex gap-2"><Button size="sm" variant="outline" onClick={() => openEdit(p)}>Edit</Button><Button size="sm" variant="destructive" onClick={() => window.confirm("Delete property?") && remove.mutate(String(p.id_rumah))}>Delete</Button></TableCell></TableRow>
					))}</TableBody>
				</Table>
			</div>
			<Dialog open={open} onOpenChange={setOpen}><DialogContent><DialogHeader><DialogTitle>{selected ? "Edit property" : "Add property"}</DialogTitle></DialogHeader>
				<div className="grid gap-4"><Label>Name<Input value={form.nama_properti} onChange={(e) => setForm({ ...form, nama_properti: e.target.value })} /></Label><Label>City<Input value={form.kota} onChange={(e) => setForm({ ...form, kota: e.target.value })} /></Label><Label>Address<Input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} /></Label><Label>Price<Input type="number" value={form.harga_per_malam} onChange={(e) => setForm({ ...form, harga_per_malam: Number(e.target.value) })} /></Label><Label>Type<select className="h-9 rounded-md border px-3" value={form.tipe} onChange={(e) => setForm({ ...form, tipe: e.target.value as TipeRumah })}><option value="RUMAH">House</option><option value="VILA">Villa</option><option value="APARTEMEN">Apartment</option><option value="PAVILIUN">Pavilion</option></select></Label><Label><input type="checkbox" checked={form.status_publikasi} onChange={(e) => setForm({ ...form, status_publikasi: e.target.checked })} /> Publish</Label></div>
				<DialogFooter><Button onClick={submit} disabled={create.isPending || update.isPending}>Save</Button></DialogFooter>
			</DialogContent></Dialog>
		</div>
	);
};

export default PropertiesView;
