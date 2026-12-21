"use client";

import { Button } from "@/components/ui/button";
import DataTable from "@/src/components/common/DataTable";
import { Column } from "@/src/components/common/DataTable/types";
import useAdminBackup, { AdminBackup } from "./useAdminBackup";

const columns: Column<AdminBackup>[] = [
	{ key: "nama_file", title: "File" },
	{ key: "tipe_backup", title: "Type" },
	{ key: "ukuran_file", title: "Size" },
	{ key: "dibuat_pada", title: "Created" },
	{ key: "actions", title: "Aksi", className: "text-right" },
];

const BackupView = () => {
	const { backups, isLoading, create, restore, remove } = useAdminBackup();

	const renderCell = (
		backup: AdminBackup,
		key: keyof AdminBackup | "actions",
	) => {
		switch (key) {
			case "ukuran_file":
				return `${backup.ukuran_file} bytes`;
			case "dibuat_pada":
				return new Date(backup.dibuat_pada).toLocaleString("id-ID");
			case "actions":
				return (
					<div className="flex justify-end gap-2">
						<Button
							size="sm"
							variant="outline"
							onClick={() => {
								const confirmation = window.prompt(
									"Ketik RESTORE_RENTHOUSE untuk melanjutkan",
								);
								if (confirmation) {
									restore.mutate({
										id: backup.id_backup,
										confirmation,
									});
								}
							}}
						>
							Restore
						</Button>
						<Button
							size="sm"
							variant="destructive"
							onClick={() =>
								window.confirm("Hapus backup?") &&
								remove.mutate(backup.id_backup)
							}
						>
							Hapus
						</Button>
					</div>
				);
			default:
				return String(backup[key] ?? "-");
		}
	};

	return (
		<DataTable
			title="Backup & recovery"
			description="Manage database recovery points."
			data={backups}
			columns={columns}
			renderCell={renderCell}
			loading={isLoading}
			addLabel="Run backup"
			onAdd={() => create.mutate()}
			totalData={backups.length}
			page={1}
			totalPage={1}
			limit={backups.length || 10}
			showLimit={false}
			itemLabel="backups"
		/>
	);
};

export default BackupView;
