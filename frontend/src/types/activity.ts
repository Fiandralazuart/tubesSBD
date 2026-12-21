export interface ActivityLog {
	id_log: string;
	id_pengguna: string | null;
	nama_pengguna: string | null;
	aktivitas: string;
	tabel_terkait: string;
	id_data: string | null;
	dibuat_pada: string;
}
