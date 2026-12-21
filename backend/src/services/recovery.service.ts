import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import storageService from "./storage.service";
import backupService from "./backup.service";
import { adminPool } from "../config/database";

const TEMP_DIR = process.env.BACKUP_TEMP_DIR || "/tmp/renthouse-backups";

class RecoveryService {
	private async restoreDatabase(filePath: string) {
		const args = [
			`--host=${process.env.DB_HOST}`,
			`--port=${process.env.DB_PORT || 3306}`,
			`--user=${process.env.DB_USER}`,
			process.env.DB_NAME!,
		];

		return new Promise<void>((resolve, reject) => {
			const child = spawn("mysql", args, {
				env: {
					...process.env,
					MYSQL_PWD: process.env.DB_PASSWORD,
				},
			});

			const input = fs.createReadStream(filePath);

			input.pipe(child.stdin);

			let errorOutput = "";

			child.stderr.on("data", (data) => {
				errorOutput += data.toString();
			});

			child.on("error", reject);

			child.on("close", (code) => {
				if (code === 0) {
					resolve();
				} else {
					reject(new Error(`Recovery failed: ${errorOutput}`));
				}
			});
		});
	}

	async restoreBackup(backupId: number, adminId: number, confirmation: string) {
		if (confirmation !== "RESTORE_RENTHOUSE") {
			throw new Error("Invalid recovery confirmation");
		}

		if (process.env.ALLOW_PRODUCTION_RECOVERY !== "true") {
			throw new Error("Production recovery is disabled");
		}

		const backup = await backupService.getBackupById(backupId);

		const filePath = path.join(TEMP_DIR, `restore_${Date.now()}.sql`);

		try {
			await fs.promises.mkdir(TEMP_DIR, {
				recursive: true,
			});

			// Backup kondisi database sebelum recovery.
			await backupService.createBackup("MANUAL");

			// Download backup dari R2.
			await storageService.downloadFile(backup.lokasi_storage, filePath);

			// Restore database.
			await this.restoreDatabase(filePath);

			await adminPool.execute(
				`INSERT INTO recovery_logs
                (id_backup, id_pengguna, status, deskripsi, dibuat_pada)
                VALUES (?, ?, ?, ?, NOW())`,
				[
					backupId,
					adminId,
					"SUCCESS",
					`Database restored from ${backup.nama_file}`,
				],
			);

			return {
				message: "Database recovery completed",
				backup: backup.nama_file,
			};
		} catch (error: any) {
			await adminPool.execute(
				`INSERT INTO recovery_logs
                (id_backup, id_pengguna, status, deskripsi, dibuat_pada)
                VALUES (?, ?, ?, ?, NOW())`,
				[backupId, adminId, "FAILED", error.message],
			);

			throw error;
		} finally {
			await fs.promises.rm(filePath, {
				force: true,
			});
		}
	}
}

export default new RecoveryService();
