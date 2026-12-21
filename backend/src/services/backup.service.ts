import { spawn } from "child_process";
import fs from "fs";
import path from "path";
import storageService from "./storage.service";
import { adminPool } from "../config/database";

const TEMP_DIR = process.env.BACKUP_TEMP_DIR || "/tmp/renthouse-backups";

class BackupService {
	private generateFileName() {
		const timestamp = new Date()
			.toISOString()
			.replace(/[-:]/g, "")
			.replace("T", "_")
			.replace(/\..+/, "");

		return `renthouse_${timestamp}.sql`;
	}

	private async createDump(filePath: string) {
		const args = [
			`--host=${process.env.DB_HOST}`,
			`--port=${process.env.DB_PORT || 3306}`,
			`--user=${process.env.DB_USER}`,
			"--single-transaction",
			"--routines",
			"--triggers",
			"--events",
			"--no-tablespaces",
			"--set-gtid-purged=OFF",
			process.env.DB_NAME!,
		];

		return new Promise<void>((resolve, reject) => {
			const child = spawn("mysqldump", args, {
				env: {
					...process.env,
					MYSQL_PWD: process.env.DB_PASSWORD,
				},
			});

			const output = fs.createWriteStream(filePath);

			child.stdout.pipe(output);

			let errorOutput = "";

			child.stderr.on("data", (data) => {
				errorOutput += data.toString();
			});

			child.on("error", (error) => {
				output.destroy();
				reject(error);
			});

			child.on("close", (code) => {
				if (code === 0) {
					output.end(() => resolve());
				} else {
					output.destroy();

					reject(new Error(`mysqldump failed: ${errorOutput}`));
				}
			});
		});
	}

	async createBackup(type: "MANUAL" | "AUTO" = "MANUAL") {
		await fs.promises.mkdir(TEMP_DIR, {
			recursive: true,
		});

		const fileName = this.generateFileName();
		const filePath = path.join(TEMP_DIR, fileName);
		const storageKey = `renthouse/${fileName}`;

		try {
			await this.createDump(filePath);

			const stats = await fs.promises.stat(filePath);

			if (stats.size === 0) {
				throw new Error("Backup file is empty");
			}

			await storageService.uploadFile(filePath, storageKey);

			const [result]: any = await adminPool.execute(
				`INSERT INTO backup_logs
                (nama_file, lokasi_storage, ukuran_file, tipe_backup, status, dibuat_pada)
                VALUES (?, ?, ?, ?, ?, NOW())`,
				[fileName, storageKey, stats.size, type, "SUCCESS"],
			);

			return {
				id_backup: result.insertId,
				nama_file: fileName,
				lokasi_storage: storageKey,
				ukuran_file: stats.size,
				tipe_backup: type,
				status: "SUCCESS",
			};
		} catch (error: any) {
			throw new Error(`Backup failed: ${error.message}`);
		} finally {
			await fs.promises.rm(filePath, {
				force: true,
			});
		}
	}

	async getBackupHistory() {
		const [rows] = await adminPool.execute(
			`SELECT * FROM backup_logs
             ORDER BY dibuat_pada DESC`,
		);

		return rows;
	}

	async getBackupById(id: number) {
		const [rows]: any = await adminPool.execute(
			`SELECT * FROM backup_logs
             WHERE id_backup = ?`,
			[id],
		);

		if (!rows.length) {
			throw new Error("Backup not found");
		}

		return rows[0];
	}

	async deleteBackup(id: number) {
		const backup = await this.getBackupById(id);

		await storageService.deleteFile(backup.lokasi_storage);

		await adminPool.execute(`DELETE FROM backup_logs WHERE id_backup = ?`, [id]);

		return true;
	}
}

export default new BackupService();
