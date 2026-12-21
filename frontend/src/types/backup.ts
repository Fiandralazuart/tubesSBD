export interface Backup {
	id_backup: number;
	nama_file: string;
	lokasi_storage: string;
	ukuran_file: number;
	tipe_backup: "MANUAL" | "AUTO";
	status: "SUCCESS" | "FAILED";
	dibuat_pada: string;
}
