import { spawn } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGunzip, createGzip } from "node:zlib";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const HOST = process.env.DB_HOST || "127.0.0.1";
const PORT = process.env.DB_PORT || "3306";
const DB = process.env.DB_NAME || "renthouse_db";
const USER = process.env.DB_BACKUP_USER || "";
const PASS = process.env.DB_BACKUP_PASSWORD || "";

const BASE = process.env.BACKUP_BASE || path.resolve("database/backup/storage"); // tempat menyimpan backup
const FULL = path.join(BASE, "full");
const BINLOG = path.join(BASE, "binlog");
const LOG = path.join(BASE, "backup.log");
const KEEP_DAYS = 14;

// Cloudflare R2 (opsional). Aktif hanya kalau keempat variabel ini terisi di .env
const R2_ENDPOINT = process.env.R2_ENDPOINT || "";
const R2_KEY_ID = process.env.R2_ACCESS_KEY_ID || "";
const R2_SECRET = process.env.R2_SECRET_ACCESS_KEY || "";
const R2_BUCKET = process.env.R2_BUCKET_NAME || "";
// folder di dalam bucket; dipisah dari folder renthouse/ milik API backup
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
const env = { ...process.env, MYSQL_PWD: PASS };

const pad = (n: number) => String(n).padStart(2, "0");

function stamp(d = new Date()) {
	return (
		`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` +
		`_${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`
	);
}

const log = (msg: string) => fs.appendFile(LOG, `${stamp()} ${msg}\n`);

function run(cmd: string, args: string[]) {
	return new Promise<void>((resolve, reject) => {
		const p = spawn(cmd, args, { env, stdio: "inherit" });
		p.on("error", reject);
		p.on("close", (code) =>
			code === 0 ? resolve() : reject(new Error(`${cmd} gagal (kode ${code})`)),
		);
	});
}

async function rotate() {
	const limit = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
	for (const name of await fs.readdir(FULL)) {
		if (!name.endsWith(".sql.gz")) continue;
		const file = path.join(FULL, name);
		if ((await fs.stat(file)).mtimeMs < limit) await fs.rm(file);
	}
}

// Nomor urut di ujung nama file binlog, mis. binlog.000040 -> 40
function nomorBinlog(nama: string) {
	const m = nama.match(/\.(\d+)$/);
	return m ? Number(m[1]) : null;
}

// Header full backup berisi titik awal binlog, ditulis oleh mysqldump:
//   -- CHANGE MASTER TO MASTER_LOG_FILE='binlog.000040', MASTER_LOG_POS=157;
// (MySQL 8.4 menulisnya CHANGE REPLICATION SOURCE ... SOURCE_LOG_FILE).
// Hanya bagian awal file yang dibaca, bukan seluruh dump.
async function bacaPenandaBinlog(file: string) {
	const input = createReadStream(file);
	const gunzip = createGunzip();
	input.on("error", (err) => gunzip.destroy(err));
	input.pipe(gunzip);
	try {
		let teks = "";
		for await (const potongan of gunzip) {
			teks += potongan.toString("utf8");
			const m = teks.match(/(?:MASTER|SOURCE)_LOG_FILE='([^']+)'/);
			if (m) return m[1];
			if (teks.length > 1024 * 1024) break;
		}
		return null;
	} finally {
		input.destroy();
		gunzip.destroy();
	}
}

// Binlog yang dibutuhkan untuk pemulihan: dari titik full backup ke atas.
// Ambangnya memakai full TERBARU KEDUA (kalau ada), bukan yang terbaru. Alasannya:
// binlog yang sedang aktif saat full baru dibuat ditutup oleh full itu, nomornya
// lebih kecil dari penanda baru. Dengan ambang yang lebih rendah satu langkah,
// file batas itu tetap tersalin dan rantai binlog antar-full tidak putus.
// Hasil null = belum ada full backup, atau penandanya tidak terbaca.
async function binlogAwal() {
	const daftar = (await fs.readdir(FULL).catch(() => [] as string[]))
		.filter((n) => n.endsWith(".sql.gz"))
		.sort();
	for (const berkas of daftar.slice(-2)) {
		const nama = await bacaPenandaBinlog(path.join(FULL, berkas)).catch(
			() => null,
		);
		const nomor = nama ? nomorBinlog(nama) : null;
		if (nama && nomor !== null) return { nama, nomor };
	}
	return null;
}

type Awal = Awaited<ReturnType<typeof binlogAwal>>;

// Pemilah nama file binlog. Tanpa titik awal, semua file dianggap perlu
// (lebih aman menyalin berlebih daripada kehilangan binlog yang dibutuhkan).
const dibutuhkan = (awal: Awal) => (nama: string) => {
	if (!awal) return true;
	const nomor = nomorBinlog(nama);
	return nomor === null || nomor >= awal.nomor;
};

// Mengunggah file di folder lokal yang belum ada di R2.
// Aman dijalankan berulang: file yang sudah ada dilewati, yang gagal
// diunggah kemarin otomatis dicoba lagi pada jalan berikutnya.
async function syncR2(
	dir: string,
	folder: "full" | "binlog",
	saring?: (nama: string) => boolean,
) {
	if (!R2_ON) return;

	let sdk: typeof import("@aws-sdk/client-s3");
	try {
		sdk = await import("@aws-sdk/client-s3");
	} catch {
		throw new Error(
			"paket @aws-sdk/client-s3 belum terpasang (jalankan: npm install @aws-sdk/client-s3)",
		);
	}

	const { S3Client, ListObjectsV2Command, PutObjectCommand } = sdk;
	const s3 = new S3Client({
		region: "auto",
		endpoint: R2_ENDPOINT,
		credentials: { accessKeyId: R2_KEY_ID, secretAccessKey: R2_SECRET },
		// R2 tidak memerlukan checksum tambahan dari SDK versi baru;
		// tanpa ini isi unggahan dibungkus format ekstra
		requestChecksumCalculation: "WHEN_REQUIRED",
		responseChecksumValidation: "WHEN_REQUIRED",
	});
	const prefix = `${R2_PREFIX}/${folder}/`;

	try {
		const sudahAda = new Set<string>();
		let token: string | undefined;
		do {
			const res = await s3.send(
				new ListObjectsV2Command({
					Bucket: R2_BUCKET,
					Prefix: prefix,
					ContinuationToken: token,
				}),
			);
			for (const obj of res.Contents ?? []) {
				if (obj.Key) sudahAda.add(obj.Key);
			}
			token = res.NextContinuationToken;
		} while (token);

		let baru = 0;
		for (const name of await fs.readdir(dir)) {
			if (folder === "full" && !name.endsWith(".sql.gz")) continue;
			if (saring && !saring(name)) continue;
			const file = path.join(dir, name);
			const info = await fs.stat(file);
			if (!info.isFile()) continue;

			const key = prefix + name;
			if (sudahAda.has(key)) continue;

			await s3.send(
				new PutObjectCommand({
					Bucket: R2_BUCKET,
					Key: key,
					Body: createReadStream(file),
					ContentLength: info.size,
				}),
			);
			baru++;
		}
		await log(`r2 ${folder} OK +${baru} file`);
	} finally {
		s3.destroy();
	}
}

// Backup lokal sudah selesai sebelum langkah ini dipanggil,
// jadi kegagalan R2 hanya dicatat dan tidak menghapus apa pun.
async function unggah(
	dir: string,
	folder: "full" | "binlog",
	saring?: (nama: string) => boolean,
) {
	try {
		await fs.mkdir(dir, { recursive: true });
		await syncR2(dir, folder, saring);
	} catch (err) {
		const msg = err instanceof Error ? err.message : String(err);
		console.error(err);
		await log(`r2 GAGAL ${msg}`).catch(() => {});
		process.exitCode = 1;
	}
}

async function fullBackup() {
	await fs.mkdir(FULL, { recursive: true });
	const start = Date.now();
	const file = path.join(FULL, `renthouse_full_${stamp()}.sql.gz`);

	const dump = spawn(
		"mysqldump",
		[
			...connArgs,
			"--single-transaction",
			"--routines",
			"--triggers",
			"--flush-logs",
			"--source-data=2",
			"--databases",
			DB,
		],
		{ env, stdio: ["ignore", "pipe", "inherit"] },
	);

	const exited = new Promise<number | null>((resolve, reject) => {
		dump.on("error", reject);
		dump.on("close", resolve);
	});

	try {
		const [, code] = await Promise.all([
			pipeline(dump.stdout, createGzip(), createWriteStream(file)),
			exited,
		]);
		if (code !== 0) throw new Error(`mysqldump gagal (kode ${code})`);
	} catch (err) {
		await fs.rm(file, { force: true });
		throw err;
	}

	await rotate();
	const detik = Math.round((Date.now() - start) / 1000);
	await log(`full OK ${detik}s ${path.basename(file)}`);
	await unggah(FULL, "full");
}

async function binlogBackup() {
	await fs.mkdir(BINLOG, { recursive: true });
	const awal = await binlogAwal();
	const saring = dibutuhkan(awal);
	const conn = await mysql.createConnection({
		host: HOST,
		port: Number(PORT),
		user: USER,
		password: PASS,
		allowPublicKeyRetrieval: true,
	}); // BISA GANTI KE SQL ATAU TAR.SQL

	try {
		await conn.query("FLUSH BINARY LOGS");
		const [rows] = await conn.query<mysql.RowDataPacket[]>(
			"SHOW BINARY LOGS",
		);
		const names: string[] = rows.map((r) => r.Log_name);
		const closed = names.slice(0, -1).filter(saring);
		const have = new Set(await fs.readdir(BINLOG));
		const todo = closed.filter((n) => !have.has(n));

		if (todo.length > 0) {
			await run("mysqlbinlog", [
				...connArgs,
				"--read-from-remote-server",
				"--raw",
				`--result-file=${BINLOG}/`,
				...todo,
			]);
		}
		await log(
			awal
				? `binlog OK +${todo.length} file (mulai dari ${awal.nama})`
				: `binlog OK +${todo.length} file (PERINGATAN: titik awal dari full backup tidak ditemukan, semua binlog disalin)`,
		);
	} finally {
		await conn.end();
	}
	await unggah(BINLOG, "binlog", saring);
}

// Menjalankan backup berulang di dalam satu proses, sebagai pengganti
// Task Scheduler / cron. Proses harus tetap hidup: biarkan terminalnya
// terbuka, atau jalankan lewat pm2 / layanan di server.
// Atur selang waktunya di .env (satuan menit):
//   BACKUP_FULL_MENIT=5      BACKUP_BINLOG_MENIT=1
async function jadwal() {
	const menit = (nama: string, bawaan: number) => {
		const n = Number(process.env[nama]);
		return Number.isFinite(n) && n > 0 ? n : bawaan;
	};
	const fullMenit = menit("BACKUP_FULL_MENIT", 5);
	const binlogMenit = menit("BACKUP_BINLOG_MENIT", 1);

	// Satu pekerjaan pada satu waktu; kalau sedang sibuk, giliran itu dilewati
	let berjalan = false;
	const jalankan = async (
		nama: "full" | "binlog",
		kerja: () => Promise<void>,
	) => {
		if (berjalan) {
			await log(`${nama} dilewati (backup lain masih berjalan)`);
			return;
		}
		berjalan = true;
		try {
			await kerja();
		} catch (err) {
			const msg = err instanceof Error ? err.message : String(err);
			console.error(err);
			await log(`${nama} GAGAL ${msg}`).catch(() => {});
		} finally {
			berjalan = false;
		}
	};

	await log(
		`jadwal aktif: full tiap ${fullMenit} menit, binlog tiap ${binlogMenit} menit`,
	);
	console.log(
		`Jadwal aktif: full tiap ${fullMenit} menit, binlog tiap ${binlogMenit} menit. Hentikan dengan Ctrl+C.`,
	);

	// full pertama langsung dibuat supaya binlog punya titik awal
	await jalankan("full", fullBackup);
	setInterval(() => void jalankan("full", fullBackup), fullMenit * 60_000);
	setInterval(() => void jalankan("binlog", binlogBackup), binlogMenit * 60_000);

	process.on("SIGINT", async () => {
		await log("jadwal berhenti").catch(() => {});
		process.exit(0);
	});
}

async function main() {
	await fs.mkdir(BASE, { recursive: true });
	const mode = process.argv[2];

	if (mode === "full") await fullBackup();
	else if (mode === "binlog") await binlogBackup();
	else if (mode === "jadwal") await jadwal();
	else if (mode === "sync") {
		if (!R2_ON) {
			console.log(
				"R2 belum dikonfigurasi: isi R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME di .env",
			);
			process.exitCode = 1;
		} else {
			await unggah(FULL, "full");
			await unggah(BINLOG, "binlog", dibutuhkan(await binlogAwal()));
		}
	} else {
		console.log(
			"Pemakaian: npm run backup:full | npm run backup:binlog | npm run backup:sync | npm run backup:jadwal",
		);
		process.exitCode = 1;
	}
}

main().catch(async (err) => {
	console.error(err);
	await log(`GAGAL ${err.message}`).catch(() => {});
	process.exitCode = 1;
});