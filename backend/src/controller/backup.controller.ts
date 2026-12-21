import { Response } from "express";
import { promises as fs } from "fs";

import backupService from "../services/backup.service";
import recoveryService from "../services/recovery.service";
import storageService from "../services/storage.service";
import response from "../utils/response";
import { IReqUser } from "../utils/interface";

export default {
	async createBackup(req: IReqUser, res: Response) {
		try {
			const result = await backupService.createBackup("MANUAL");

			return response.created(res, result, "Backup berhasil dibuat");
		} catch (error) {
			return response.error(res, error, "Gagal membuat backup");
		}
	},

	async getBackupHistory(req: IReqUser, res: Response) {
		try {
			const result = await backupService.getBackupHistory();

			return response.success(res, result, "Berhasil mengambil riwayat backup");
		} catch (error) {
			return response.error(res, error, "Gagal mengambil riwayat backup");
		}
	},

	async getBackupDetail(req: IReqUser, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
				return response.badRequest(res, "ID backup tidak valid");
			}

			const result = await backupService.getBackupById(Number(id));

			if (!result) {
				return response.notFound(res, "Data backup tidak ditemukan");
			}

			return response.success(res, result, "Berhasil mengambil detail backup");
		} catch (error) {
			return response.error(res, error, "Gagal mengambil detail backup");
		}
	},

	async downloadBackup(req: IReqUser, res: Response) {
		let filePath: string | null = null;

		try {
			const { id } = req.params;

			if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
				return response.badRequest(res, "ID backup tidak valid");
			}

			const backup = await backupService.getBackupById(Number(id));

			if (!backup) {
				return response.notFound(res, "Data backup tidak ditemukan");
			}

			const safeFileName = `backup-${id}-${Date.now()}.sql`;
			filePath = `/tmp/${safeFileName}`;

			await storageService.downloadFile(backup.lokasi_storage, filePath);

			return res.download(filePath, backup.nama_file, async (error) => {
				if (filePath) {
					await fs.rm(filePath, { force: true }).catch(() => {});
				}

				if (error && !res.headersSent) {
					return response.error(res, error, "Gagal mengunduh file backup");
				}
			});
		} catch (error) {
			if (filePath) {
				await fs.rm(filePath, { force: true }).catch(() => {});
			}

			return response.error(res, error, "Gagal mengunduh backup");
		}
	},

	async deleteBackup(req: IReqUser, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
				return response.badRequest(res, "ID backup tidak valid");
			}

			await backupService.deleteBackup(Number(id));

			return response.success(res, null, "Backup berhasil dihapus");
		} catch (error) {
			return response.error(res, error, "Gagal menghapus backup");
		}
	},

	async restoreBackup(req: IReqUser, res: Response) {
		try {
			const { id } = req.params;

			if (typeof id !== "string" || !/^[1-9]\d*$/.test(id)) {
				return response.badRequest(res, "ID backup tidak valid");
			}

			if (req.user?.peran !== "ADMIN") {
				return res.status(403).json({
					success: false,
					message: "Hanya admin yang dapat melakukan recovery",
				});
			}

			const adminId = Number(req.user.id_pengguna);

			if (!Number.isSafeInteger(adminId) || adminId <= 0) {
				return res.status(401).json({
					success: false,
					message: "Identitas admin tidak valid",
				});
			}

			const { confirmation } = req.body;

			if (typeof confirmation !== "string" || !confirmation.trim()) {
				return response.badRequest(res, "Konfirmasi recovery wajib diisi");
			}

			const result = await recoveryService.restoreBackup(
				Number(id),
				adminId,
				confirmation,
			);

			return response.success(
				res,
				result,
				result.message || "Recovery berhasil dilakukan",
			);
		} catch (error) {
			return response.error(res, error, "Gagal melakukan recovery database");
		}
	},
};
