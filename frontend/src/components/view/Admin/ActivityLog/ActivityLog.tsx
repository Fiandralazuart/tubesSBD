"use client";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import useAdminActivity from "./useAdminActivity";

const ActivityLogView = () => {
	const { activities, isLoading } = useAdminActivity();
	return <div className="space-y-6"><div><h1 className="text-4xl font-bold">Activity log</h1><p className="text-slate-500">Chronological system activity.</p></div><div className="overflow-hidden rounded-2xl border bg-white"><Table><TableHeader><TableRow><TableHead>Actor</TableHead><TableHead>Activity</TableHead><TableHead>Table</TableHead><TableHead>Record</TableHead><TableHead>Time</TableHead></TableRow></TableHeader><TableBody>{isLoading ? <TableRow><TableCell colSpan={5}>Memuat...</TableCell></TableRow> : activities.map((a) => <TableRow key={a.id_log}><TableCell>{a.nama_pengguna ?? "-"}</TableCell><TableCell>{a.aktivitas}</TableCell><TableCell>{a.tabel_terkait}</TableCell><TableCell>{a.id_data ?? "-"}</TableCell><TableCell>{new Date(a.dibuat_pada).toLocaleString("id-ID")}</TableCell></TableRow>)}</TableBody></Table></div></div>;
};

export default ActivityLogView;
