import {
	S3Client,
	PutObjectCommand,
	GetObjectCommand,
	DeleteObjectCommand,
	ListObjectsV2Command,
} from "@aws-sdk/client-s3";

import fs from "fs";
import path from "path";
import { pipeline } from "stream/promises";

const requiredEnv = [
	"R2_ENDPOINT",
	"R2_ACCESS_KEY_ID",
	"R2_SECRET_ACCESS_KEY",
	"R2_BUCKET_NAME",
];

for (const key of requiredEnv) {
	if (!process.env[key]) {
		throw new Error(`Environment variable ${key} belum dikonfigurasi`);
	}
}

const bucket = process.env.R2_BUCKET_NAME!;

const s3 = new S3Client({
	region: "auto",
	endpoint: process.env.R2_ENDPOINT,
	credentials: {
		accessKeyId: process.env.R2_ACCESS_KEY_ID!,
		secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
	},
});

class StorageService {
	async uploadFile(filePath: string, key: string) {
		if (!fs.existsSync(filePath)) {
			throw new Error(`File tidak ditemukan: ${filePath}`);
		}

		const fileStream = fs.createReadStream(filePath);

		try {
			await s3.send(
				new PutObjectCommand({
					Bucket: bucket,
					Key: key,
					Body: fileStream,
					ContentType: "application/sql",
				}),
			);

			return {
				key,
				bucket,
			};
		} catch (error) {
			fileStream.destroy();
			throw error;
		}
	}

	async downloadFile(key: string, destination: string) {
		const response = await s3.send(
			new GetObjectCommand({
				Bucket: bucket,
				Key: key,
			}),
		);

		if (!response.Body) {
			throw new Error("Backup file not found in storage");
		}

		await fs.promises.mkdir(path.dirname(destination), {
			recursive: true,
		});

		const fileStream = fs.createWriteStream(destination);

		try {
			await pipeline(response.Body.transformToWebStream(), fileStream);

			return destination;
		} catch (error) {
			await fs.promises.rm(destination, { force: true });
			throw error;
		}
	}

	async listFiles() {
		const files = [];
		let continuationToken: string | undefined;

		do {
			const response = await s3.send(
				new ListObjectsV2Command({
					Bucket: bucket,
					Prefix: "renthouse/",
					ContinuationToken: continuationToken,
				}),
			);

			files.push(...(response.Contents ?? []));
			continuationToken = response.NextContinuationToken;
		} while (continuationToken);

		return files;
	}

	async deleteFile(key: string) {
		if (!key.startsWith("renthouse/")) {
			throw new Error("Invalid backup storage key");
		}

		await s3.send(
			new DeleteObjectCommand({
				Bucket: bucket,
				Key: key,
			}),
		);

		return true;
	}
}

export default new StorageService();
