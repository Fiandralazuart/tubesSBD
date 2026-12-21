"use client";

import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useAdminBackup from "./useAdminBackup";

const BackupView = () => {
	const { backups, isLoading, create, restore, remove } = useAdminBackup();
	return <div className="space-y-6"><div className="flex items-center justify-between"><div><h1 className="text-4xl font-bold">Backup & recovery</h1><p className="text-slate-500">Manage database recovery points.</p></div><Button onClick={() => create.mutate()} disabled={create.isPending}>Run backup</Button></div><div className="overflow-hidden rounded-2xl border bg-white"><Table><TableHeader><TableRow><TableHead>File</TableHead><TableHead>Type</TableHead><TableHead>Size</TableHead><TableHead>Created</TableHead><TableHead>Aksi</TableHead></TableRow></TableHeader><TableBody>{isLoading ? <TableRow><TableCell colSpan={5}>Memuat...</TableCell></TableRow> : backups.map((b) => <TableRow key={b.id_backup}><TableCell>{b.nama_file}</TableCell><TableCell>{b.tipe_backup}</TableCell><TableCell>{b.ukuran_file} bytes</TableCell><TableCell>{new Date(b.dibuat_pada).toLocaleString("id-ID")}</TableCell><TableCell className="flex gap-2"><Button size="sm" variant="outline" onClick={() => { const confirmation = window.prompt('Ketik RESTORE_RENTHOUSE untuk melanjutkan'); if (confirmation) restore.mutate({ id: b.id_backup, confirmation }); }}>Restore</Button><Button size="sm" variant="destructive" onClick={() => window.confirm("Hapus backup?") && remove.mutate(b.id_backup)}>Hapus</Button></TableCell></TableRow>)}</TableBody></Table></div></div>;
};

export default BackupView;
