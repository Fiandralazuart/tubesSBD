import { spawn } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const HOST = process.env.DB_HOST || "127.0.0.1";
const PORT = Number(process.env.DB_PORT || "3306");
const DB = process.env.DB_NAME || "renthouse_db";
const USER = process.env.DB_BACKUP_USER || "";
const PASS = process.env.DB_BACKUP_PASSWORD || "";

const BASE = path.resolve(process.env.BACKUP_BASE || "database/backup/storage");
const FULL = path.join(BASE, "full");
const BINLOG = path.join(BASE, "binlog");
const LOG = path.join(BASE, "backup.log");

const KEEP_DAYS = Number(process.env.BACKUP_KEEP_DAYS || 14);

const FULL_MINUTE = Number(process.env.BACKUP_FULL_MENIT || 1);
const BINLOG_MINUTE = Number(process.env.BACKUP_BINLOG_MENIT || 1);

const R2_ENDPOINT = process.env.R2_ENDPOINT || "";
const R2_KEY_ID = process.env.R2_ACCESS_KEY_ID || "";
const R2_SECRET = process.env.R2_SECRET_ACCESS_KEY || "";
const R2_BUCKET = process.env.R2_BUCKET_NAME || "";
const R2_PREFIX = (process.env.R2_BACKUP_PREFIX || "kita").replace(
	/^\/+|\/+$/g,
	"",
);

const R2_ON = Boolean(R2_ENDPOINT && R2_KEY_ID && R2_SECRET && R2_BUCKET);

const connArgs = [
	`--host=${HOST}`,
	`--port=${PORT}`,
	`--user=${USER}`,
	"--protocol=TCP",
];

const env = {
	...process.env,
	MYSQL_PWD: PASS,
};

const pad = (n: number) => String(n).padStart(2, "0");

function stamp(date = new Date()) {
	return (
		`${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
		`_${pad(date.getHours())}${pad(date.getMinutes())}${pad(date.getSeconds())}`
	);
}

function waktu() {
	return new Date().toLocaleString("id-ID", {
		timeZone: "Asia/Jakarta",
	});
}

function formatUkuran(bytes: number) {
	const units = ["B", "KB", "MB", "GB", "TB"];
	let size = bytes;
	let index = 0;

	while (size >= 1024 && index < units.length - 1) {
		size /= 1024;
		index++;
	}

	return `${size.toFixed(2)} ${units[index]}`;
}

async function log(message: string) {
	await fs.mkdir(BASE, { recursive: true });

	const output = `[${waktu()}] ${message}`;

	console.log(output);

	await fs.appendFile(LOG, `${output}\n`);
}

function errorMessage(error: unknown) {
	return error instanceof Error ? error.message : String(error);
}

function run(command: string, args: string[]) {
	return new Promise<void>((resolve, reject) => {
		const process = spawn(command, args, {
			env,
			stdio: "inherit",
		});

		process.on("error", reject);

		process.on("close", (code) => {
			if (code === 0) resolve();
			else reject(new Error(`${command} gagal (kode ${code})`));
		});
	});
}

async function rotate() {
	await fs.mkdir(FULL, { recursive: true });

	const limit = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
	let deleted = 0;

	for (const name of await fs.readdir(FULL)) {
		if (!name.endsWith(".sql.gz")) continue;

		const file = path.join(FULL, name);
		const info = await fs.stat(file);

		if (info.mtimeMs < limit) {
			await fs.rm(file);
			deleted++;
		}
	}

	if (deleted > 0) {
		await log(`RETENSI FULL | ${deleted} file lama dihapus`);
	}
}

function nomorBinlog(name: string) {
	const match = name.match(/\.(\d+)$/);
	return match ? Number(match[1]) : null;
}

async function bacaPenandaBinlog(file: string) {
	const { createGunzip } = await import("node:zlib");

	const input = createReadStream(file);
	const gunzip = createGunzip();

	input.on("error", (error) => gunzip.destroy(error));
	input.pipe(gunzip);

	try {
		let text = "";

		for await (const chunk of gunzip) {
			text += chunk.toString("utf8");

			const match = text.match(/(?:MASTER|SOURCE)_LOG_FILE='([^']+)'/);

			if (match) return match[1];

			if (text.length > 1024 * 1024) break;
		}

		return null;
	} finally {
		input.destroy();
		gunzip.destroy();
	}
}

async function binlogAwal() {
	const files = (await fs.readdir(FULL).catch(() => []))
		.filter((name) => name.endsWith(".sql.gz"))
		.sort();

	for (const name of files.slice(-2)) {
		const file = path.join(FULL, name);

		const logName = await bacaPenandaBinlog(file).catch(() => null);
		const number = logName ? nomorBinlog(logName) : null;

		if (logName && number !== null) {
			return {
				nama: logName,
				nomor: number,
			};
		}
	}

	return null;
}

type Awal = Awaited<ReturnType<typeof binlogAwal>>;

function dibutuhkan(awal: Awal) {
	return (name: string) => {
		if (!awal) return true;

		const number = nomorBinlog(name);

		return number === null || number >= awal.nomor;
	};
}

async function syncR2(
	directory: string,
	folder: "full" | "binlog",
	filter?: (name: string) => boolean,
) {
	if (!R2_ON) return;

	let sdk: typeof import("@aws-sdk/client-s3");

	try {
		sdk = await import("@aws-sdk/client-s3");
	} catch {
		throw new Error(
			"Paket @aws-sdk/client-s3 belum terpasang. Jalankan npm install @aws-sdk/client-s3",
		);
	}

	const { S3Client, ListObjectsV2Command, PutObjectCommand } = sdk;

	const s3 = new S3Client({
		region: "auto",
		endpoint: R2_ENDPOINT,
		credentials: {
			accessKeyId: R2_KEY_ID,
			secretAccessKey: R2_SECRET,
		},
		requestChecksumCalculation: "WHEN_REQUIRED",
		responseChecksumValidation: "WHEN_REQUIRED",
	});

	const prefix = `${R2_PREFIX}/${folder}/`;

	try {
		const existing = new Set<string>();
		let token: string | undefined;

		do {
			const response = await s3.send(
				new ListObjectsV2Command({
					Bucket: R2_BUCKET,
					Prefix: prefix,
					ContinuationToken: token,
				}),
			);

			for (const object of response.Contents ?? []) {
				if (object.Key) existing.add(object.Key);
			}

			token = response.NextContinuationToken;
		} while (token);

		let uploaded = 0;
		let skipped = 0;

		for (const name of await fs.readdir(directory)) {
			if (folder === "full" && !name.endsWith(".sql.gz")) continue;
			if (filter && !filter(name)) continue;

			const file = path.join(directory, name);
			const info = await fs.stat(file);

			if (!info.isFile()) continue;

			const key = prefix + name;

			if (existing.has(key)) {
				skipped++;
				continue;
			}

			await s3.send(
				new PutObjectCommand({
					Bucket: R2_BUCKET,
					Key: key,
					Body: createReadStream(file),
					ContentLength: info.size,
				}),
			);

			if (folder === "full") {
				await catatBackup(name, key, info.size);
			}

			uploaded++;

			await log(`R2 UPLOAD | ${folder} | ${name} | ${formatUkuran(info.size)}`);
		}

		await log(
			`R2 ${folder.toUpperCase()} SELESAI | Upload: ${uploaded} | Dilewati: ${skipped}`,
		);
	} finally {
		s3.destroy();
	}
}

async function unggah(
	directory: string,
	folder: "full" | "binlog",
	filter?: (name: string) => boolean,
) {
	if (!R2_ON) {
		await log(`R2 ${folder.toUpperCase()} | Tidak dikonfigurasi, dilewati`);
		return;
	}

	try {
		await syncR2(directory, folder, filter);
	} catch (error) {
		await log(`R2 ${folder.toUpperCase()} GAGAL | ${errorMessage(error)}`);
		throw error;
	}
}

async function fullBackup() {
	await fs.mkdir(FULL, { recursive: true });

	const start = Date.now();
	const filename = `renthouse_full_${stamp()}.sql.gz`;
	const file = path.join(FULL, filename);

	await log(`FULL BACKUP DIMULAI | Database: ${DB}`);

	const dump = spawn(
		"mysqldump",
		[
			...connArgs,
			"--single-transaction",
			"--routines",
			"--triggers",
			"--no-tablespaces",
			"--set-gtid-purged=OFF",
			"--source-data=2",
			"--databases",
			DB,
		],
		{
			env,
			stdio: ["ignore", "pipe", "inherit"],
		},
	);

	const exited = new Promise<number | null>((resolve, reject) => {
		dump.on("error", reject);
		dump.on("close", resolve);
	});

	try {
		const [, code] = await Promise.all([
			pipeline(
				dump.stdout!,
				createGzip(),
				createWriteStream(file, { flags: "wx" }),
			),
			exited,
		]);

		if (code !== 0) {
			throw new Error(`mysqldump gagal (kode ${code})`);
		}

		const info = await fs.stat(file);

		if (info.size === 0) {
			throw new Error("File backup kosong");
		}

		await rotate();

		const duration = ((Date.now() - start) / 1000).toFixed(1);

		await log(
			[
				"FULL BACKUP BERHASIL",
				`Database : ${DB}`,
				`File     : ${filename}`,
				`Ukuran   : ${formatUkuran(info.size)}`,
				`Durasi   : ${duration} detik`,
			].join("\n"),
		);
	} catch (error) {
		await fs.rm(file, { force: true });
		await log(`FULL BACKUP GAGAL | ${errorMessage(error)}`);
		throw error;
	}

	await unggah(FULL, "full");
}

async function binlogBackup() {
	await fs.mkdir(BINLOG, { recursive: true });

	const start = Date.now();
	const awal = await binlogAwal();
	const filter = dibutuhkan(awal);

	await log(
		`BINLOG BACKUP DIMULAI | Titik awal: ${awal?.nama ?? "Tidak ditemukan"}`,
	);

	const conn = await mysql.createConnection({
		host: HOST,
		port: PORT,
		user: USER,
		password: PASS,
		database: DB,
		connectTimeout: 15000,
	});

	let copied: string[] = [];

	try {
		await conn.query("FLUSH BINARY LOGS");

		const [rows] = await conn.query<mysql.RowDataPacket[]>("SHOW BINARY LOGS");

		const names: string[] = rows.map((row) => row.Log_name);

		const closed = names.slice(0, -1).filter(filter);
		const existing = new Set(await fs.readdir(BINLOG));

		const todo = closed.filter((name) => !existing.has(name));

		if (todo.length > 0) {
			await run("mysqlbinlog", [
				...connArgs,
				"--read-from-remote-server",
				"--raw",
				`--result-file=${BINLOG}/`,
				...todo,
			]);
		}

		for (const name of todo) {
			const file = path.join(BINLOG, name);
			const info = await fs.stat(file);

			if (info.isFile() && info.size > 0) {
				copied.push(name);
			} else {
				throw new Error(`Binlog tidak valid: ${name}`);
			}
		}

		const duration = ((Date.now() - start) / 1000).toFixed(1);

		await log(
			[
				"BINLOG BACKUP BERHASIL",
				`Database  : ${DB}`,
				`File baru : ${copied.length}`,
				`Daftar    : ${copied.join(", ") || "-"}`,
				`Titik awal: ${awal?.nama ?? "Tidak ditemukan"}`,
				`Durasi    : ${duration} detik`,
			].join("\n"),
		);
	} catch (error) {
		await log(`BINLOG BACKUP GAGAL | ${errorMessage(error)}`);
		throw error;
	} finally {
		await conn.end();
	}

	await unggah(BINLOG, "binlog", filter);
}

async function jadwal() {
	const fullMinute =
		Number.isFinite(FULL_MINUTE) && FULL_MINUTE > 0 ? FULL_MINUTE : 5;

	const binlogMinute =
		Number.isFinite(BINLOG_MINUTE) && BINLOG_MINUTE > 0 ? BINLOG_MINUTE : 1;

	let running = false;

	const execute = async (name: "full" | "binlog", job: () => Promise<void>) => {
		if (running) {
			await log(`${name.toUpperCase()} DILEWATI | Backup lain masih berjalan`);
			return;
		}

		running = true;

		try {
			await job();
		} catch (error) {
			await log(`${name.toUpperCase()} GAGAL | ${errorMessage(error)}`);
		} finally {
			running = false;
		}
	};

	await log(
		`SCHEDULER AKTIF | Full: ${fullMinute} menit | Binlog: ${binlogMinute} menit`,
	);

	await execute("full", fullBackup);

	const fullTimer = setInterval(
		() => void execute("full", fullBackup),
		fullMinute * 60_000,
	);

	const binlogTimer = setInterval(
		() => void execute("binlog", binlogBackup),
		binlogMinute * 60_000,
	);

	process.on("SIGINT", async () => {
		clearInterval(fullTimer);
		clearInterval(binlogTimer);

		await log("SCHEDULER BERHENTI");
		process.exit(0);
	});
}

async function main() {
	await fs.mkdir(BASE, { recursive: true });

	if (!USER || !PASS) {
		throw new Error("DB_BACKUP_USER atau DB_BACKUP_PASSWORD belum diatur");
	}

	const mode = process.argv[2];

	if (mode === "full") {
		await fullBackup();
	} else if (mode === "binlog") {
		await binlogBackup();
	} else if (mode === "jadwal") {
		await jadwal();
	} else if (mode === "sync") {
		if (!R2_ON) {
			throw new Error("Konfigurasi Cloudflare R2 belum lengkap");
		}

		await unggah(FULL, "full");
		await unggah(BINLOG, "binlog", dibutuhkan(await binlogAwal()));
	} else {
		throw new Error(
			"Pemakaian: npm run backup:full | backup:binlog | backup:sync | backup:jadwal",
		);
	}
}

async function catatBackup(filename: string, storageKey: string, size: number) {
	const conn = await mysql.createConnection({
		host: HOST,
		port: PORT,
		user: USER,
		password: PASS,
		database: DB,
	});

	try {
		await conn.execute(
			`INSERT INTO backup_logs
            (nama_file, lokasi_storage, ukuran_file, tipe_backup, status, dibuat_pada)
            VALUES (?, ?, ?, 'AUTO', 'SUCCESS', NOW())
            ON DUPLICATE KEY UPDATE
            ukuran_file = VALUES(ukuran_file),
            status = 'SUCCESS'`,
			[filename, storageKey, size],
		);
	} finally {
		await conn.end();
	}
}

main().catch(async (error) => {
	console.error(error);

	await log(`PROSES GAGAL | ${errorMessage(error)}`).catch(() => {});

	process.exitCode = 1;
});
