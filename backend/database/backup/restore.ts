import { spawn, type ChildProcess } from "node:child_process";
import { createReadStream, createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { createInterface } from "node:readline";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { parseArgs } from "node:util";
import { createGunzip } from "node:zlib";
import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const HOST = process.env.DB_HOST || "127.0.0.1";
const PORT = process.env.DB_PORT || "3306";
const DB = process.env.DB_NAME || "renthouse_db";
const USER = process.env.DB_RESTORE_USER || "";
const PASS = process.env.DB_RESTORE_PASSWORD ?? "";

const BASE = process.env.BACKUP_BASE || path.resolve("database/backup/storage");
const LOG = path.join(BASE, "restore.log");

const R2_ENDPOINT = process.env.R2_ENDPOINT || "";
const R2_KEY_ID = process.env.R2_ACCESS_KEY_ID || "";
const R2_SECRET = process.env.R2_SECRET_ACCESS_KEY || "";
const R2_BUCKET = process.env.R2_BUCKET_NAME || "";
const R2_PREFIX = (process.env.R2_BACKUP_PREFIX || "kita").replace(
	/^\/+|\/+$/g,
	"",
);
const R2_ON = Boolean(R2_ENDPOINT && R2_KEY_ID && R2_SECRET && R2_BUCKET);

const env = { ...process.env, MYSQL_PWD: PASS };
const mysqlArgs = [
	`--host=${HOST}`,
	`--port=${PORT}`,
	`--user=${USER}`,
	"--protocol=TCP",
	"--default-character-set=utf8mb4",
];

const { values: opsi } = parseArgs({
	options: {
		ke: { type: "string", default: "renthouse_pulih" },
		sebelum: { type: "string" },
		sampai: { type: "string" },
		full: { type: "string" },
		"dari-r2": { type: "boolean", default: false },
		timpa: { type: "boolean", default: false },
		"tanpa-binlog": { type: "boolean", default: false },
	},
	strict: true,
});

const TARGET = opsi.ke as string;

type Titik = { nomor: number; pos: number };
type Penanda = Titik & { file: string };
type Kejadian = { file: string; titik: Titik; waktu: Date | null; sql: string };
type Sumber = {
	namaFull: string[];
	namaBinlog: string[];
	dirBinlog: string;
	ambilFull: (nama: string) => Promise<string>;
	tutup: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");
// Number() menerima string | undefined, jadi aman untuk hasil regex
const angka = (s: string | undefined) => Number(s);
const fmt = (d: Date) =>
	`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ` +
	`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const detik = (ms: number) => `${(ms / 1000).toFixed(1)} detik`;
const say = (s = "") => console.log(s);
// format jam sama dengan backup.log: 2026-12-21_132610
const catat = (s: string) =>
	fs.appendFile(LOG, `${fmt(new Date()).replace(" ", "_").replaceAll(":", "")} ${s}\n`);

function tunggu(p: ChildProcess, nama: string) {
	return new Promise<number | null>((resolve, reject) => {
		p.on("error", (e) =>
			reject(
				new Error(
					`${nama} tidak bisa dijalankan (${e.message}). Pastikan ${nama} ada di PATH.`,
				),
			),
		);
		p.on("close", resolve);
	});
}

function jalankan(cmd: string, args: string[]) {
	const p = spawn(cmd, args, { env, stdio: "inherit" });
	return tunggu(p, cmd).then((kode) => {
		if (kode !== 0) throw new Error(`${cmd} gagal (kode ${kode})`);
	});
}

// ---------- membaca penanda binlog di header full backup ----------

function nomorBinlog(nama: string) {
	const m = nama.match(/\.(\d+)$/);
	return m ? Number(m[1]) : null;
}

// Header berisi: -- CHANGE MASTER TO MASTER_LOG_FILE='binlog.000040', MASTER_LOG_POS=157;
// (MySQL 8.4: CHANGE REPLICATION SOURCE ... SOURCE_LOG_FILE / SOURCE_LOG_POS)
async function bacaPenanda(file: string): Promise<Penanda | null> {
	const input = createReadStream(file);
	const gunzip = createGunzip();
	input.on("error", (err) => gunzip.destroy(err));
	input.pipe(gunzip);
	try {
		let teks = "";
		for await (const potongan of gunzip) {
			teks += potongan.toString("utf8");
			const m = teks.match(
				/(?:MASTER|SOURCE)_LOG_FILE='([^']+)',\s*(?:MASTER|SOURCE)_LOG_POS=(\d+)/,
			);
			if (m) {
				const berkas = m[1] ?? "";
				const nomor = nomorBinlog(berkas);
				return nomor === null
					? null
					: { file: berkas, nomor, pos: angka(m[2]) };
			}
			if (teks.length > 1024 * 1024) break;
		}
		return null;
	} finally {
		input.destroy();
		gunzip.destroy();
	}
}

const sebelumAtauSama = (a: Titik, b: Titik) =>
	a.nomor < b.nomor || (a.nomor === b.nomor && a.pos <= b.pos);

// renthouse_full_2026-12-21_053622.sql.gz -> waktu (jam komputer ini)
function waktuDariNamaFull(nama: string) {
	const m = nama.match(/_(\d{4})-(\d{2})-(\d{2})_(\d{2})(\d{2})(\d{2})\.sql\.gz$/);
	return m
		? new Date(angka(m[1]), angka(m[2]) - 1, angka(m[3]), angka(m[4]), angka(m[5]), angka(m[6]))
		: null;
}

function parseWaktu(teks: string) {
	const m = teks.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/);
	if (!m) return null;
	return new Date(angka(m[1]), angka(m[2]) - 1, angka(m[3]), angka(m[4]), angka(m[5]), angka(m[6]));
}

// ---------- sumber berkas: folder lokal atau R2 ----------

async function sumberLokal(): Promise<Sumber> {
	const dirFull = path.join(BASE, "full");
	const dirBinlog = path.join(BASE, "binlog");
	const baca = (d: string) => fs.readdir(d).catch(() => [] as string[]);
	return {
		namaFull: (await baca(dirFull)).filter((n) => n.endsWith(".sql.gz")).sort(),
		namaBinlog: (await baca(dirBinlog)).filter((n) => /\.\d+$/.test(n)),
		dirBinlog,
		ambilFull: async (nama) => path.join(dirFull, nama),
		tutup: () => {},
	};
}

async function sumberR2(): Promise<Sumber> {
	if (!R2_ON) {
		throw new Error(
			"R2 belum dikonfigurasi: isi R2_ENDPOINT, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME di .env",
		);
	}
	const sdk = await import("@aws-sdk/client-s3");
	const s3 = new sdk.S3Client({
		region: "auto",
		endpoint: R2_ENDPOINT,
		credentials: { accessKeyId: R2_KEY_ID, secretAccessKey: R2_SECRET },
		requestChecksumCalculation: "WHEN_REQUIRED",
		responseChecksumValidation: "WHEN_REQUIRED",
	});
	const dirFull = path.join(BASE, "dari-r2", "full");
	const dirBinlog = path.join(BASE, "dari-r2", "binlog");
	await fs.mkdir(dirFull, { recursive: true });
	await fs.mkdir(dirBinlog, { recursive: true });

	const daftar = async (folder: string) => {
		const prefix = `${R2_PREFIX}/${folder}/`;
		const hasil: { nama: string; ukuran: number }[] = [];
		let token: string | undefined;
		do {
			const res = await s3.send(
				new sdk.ListObjectsV2Command({
					Bucket: R2_BUCKET,
					Prefix: prefix,
					ContinuationToken: token,
				}),
			);
			for (const o of res.Contents ?? []) {
				if (o.Key && o.Key.length > prefix.length) {
					hasil.push({ nama: o.Key.slice(prefix.length), ukuran: o.Size ?? 0 });
				}
			}
			token = res.NextContinuationToken;
		} while (token);
		return hasil;
	};

	const unduh = async (folder: string, nama: string, ukuran: number, dir: string) => {
		const tujuan = path.join(dir, nama);
		const ada = await fs.stat(tujuan).catch(() => null);
		if (ada && ada.size === ukuran) return tujuan;
		const res = await s3.send(
			new sdk.GetObjectCommand({
				Bucket: R2_BUCKET,
				Key: `${R2_PREFIX}/${folder}/${nama}`,
			}),
		);
		await pipeline(res.Body as NodeJS.ReadableStream, createWriteStream(tujuan));
		return tujuan;
	};

	const full = (await daftar("full")).filter((o) => o.nama.endsWith(".sql.gz"));
	const binlog = (await daftar("binlog")).filter((o) => /\.\d+$/.test(o.nama));
	say(`R2: ${full.length} full backup dan ${binlog.length} binlog ditemukan.`);
	// binlog kecil, diunduh semuanya; full diunduh seperlunya saja
	for (const b of binlog) await unduh("binlog", b.nama, b.ukuran, dirBinlog);

	const ukuranFull = new Map(full.map((o) => [o.nama, o.ukuran]));
	return {
		namaFull: full.map((o) => o.nama).sort(),
		namaBinlog: binlog.map((o) => o.nama),
		dirBinlog,
		ambilFull: (nama) => unduh("full", nama, ukuranFull.get(nama) ?? 0, dirFull),
		tutup: () => s3.destroy(),
	};
}

// ---------- mencari kejadian (mis. DROP TABLE) di binlog ----------

async function pindaiFile(file: string, pola: RegExp) {
	const p = spawn(
		"mysqlbinlog",
		["--base64-output=DECODE-ROWS", `--database=${DB}`, file],
		{ stdio: ["ignore", "pipe", "pipe"] },
	);
	let galat = "";
	p.stderr?.on("data", (d) => {
		galat += d;
	});
	const selesai = tunggu(p, "mysqlbinlog");
	const baris = createInterface({ input: p.stdout!, crlfDelay: Infinity });

	let at: number | null = null;
	let waktu: Date | null = null;
	let temu: { pos: number; waktu: Date | null; sql: string } | null = null;
	for await (const b of baris) {
		const m = b.match(/^# at (\d+)$/);
		if (m) {
			at = angka(m[1]);
			continue;
		}
		const w = b.match(/^#(\d{2})(\d{2})(\d{2}) +(\d{1,2}):(\d{2}):(\d{2}) server id/);
		if (w) {
			waktu = new Date(2000 + angka(w[1]), angka(w[2]) - 1, angka(w[3]), angka(w[4]), angka(w[5]), angka(w[6]));
			continue;
		}
		if (
			b === "" ||
			b.startsWith("#") ||
			b.startsWith("/*") ||
			/^(SET|use|BEGIN|COMMIT|ROLLBACK|DELIMITER)\b/i.test(b)
		) {
			continue;
		}
		if (at !== null && pola.test(b)) temu = { pos: at, waktu, sql: b.trim() };
	}
	const kode = await selesai;
	if (kode !== 0) {
		throw new Error(
			`mysqlbinlog gagal membaca ${path.basename(file)}: ${galat.trim()}`,
		);
	}
	return temu;
}

// Mengambil kejadian TERAKHIR yang cocok (mencari dari binlog terbaru ke terlama)
async function cariKejadian(sumber: Sumber, pola: RegExp) {
	const urut = [...sumber.namaBinlog].sort(
		(a, b) => (nomorBinlog(b) ?? 0) - (nomorBinlog(a) ?? 0),
	);
	for (const nama of urut) {
		const temu = await pindaiFile(path.join(sumber.dirBinlog, nama), pola);
		const nomor = nomorBinlog(nama);
		if (temu && nomor !== null) {
			const k: Kejadian = {
				file: nama,
				titik: { nomor, pos: temu.pos },
				waktu: temu.waktu,
				sql: temu.sql,
			};
			return k;
		}
	}
	return null;
}

// ---------- memilih full backup ----------

async function pilihFull(
	sumber: Sumber,
	kejadian: Kejadian | null,
	batas: Date | null,
) {
	let kandidat = [...sumber.namaFull].reverse(); // terbaru dulu
	if (opsi.full) {
		if (!sumber.namaFull.includes(opsi.full)) {
			throw new Error(`Full backup "${opsi.full}" tidak ditemukan.`);
		}
		kandidat = [opsi.full];
	} else if (sumber.namaFull.length === 0) {
		throw new Error("Tidak ada full backup yang tersedia.");
	}

	const acuan = batas ?? kejadian?.waktu ?? null;
	for (const nama of kandidat) {
		if (!opsi.full && acuan) {
			const w = waktuDariNamaFull(nama);
			if (w && w.getTime() > acuan.getTime()) continue; // dibuat sesudah kejadian
		}
		const berkas = await sumber.ambilFull(nama);
		const penanda = await bacaPenanda(berkas).catch(() => null);
		if (!penanda) {
			say(`  (dilewati) ${nama}: penanda binlog tidak terbaca`);
			continue;
		}
		if (kejadian && !sebelumAtauSama(penanda, kejadian.titik)) continue;
		return { nama, berkas, penanda };
	}
	throw new Error(
		kejadian
			? "Tidak ada full backup yang dibuat SEBELUM kejadian itu."
			: "Tidak ada full backup yang cocok dengan waktu yang diminta.",
	);
}

// ---------- menyusun rantai binlog ----------

function rantaiBinlog(sumber: Sumber, penanda: Penanda, akhir: number | null) {
	const awalan = penanda.file.replace(/\d+$/, "");
	const lebar = penanda.file.length - awalan.length;
	const ada = new Set(sumber.namaBinlog);
	const daftar: string[] = [];
	for (let n = penanda.nomor; akhir === null || n <= akhir; n++) {
		const nama = awalan + String(n).padStart(lebar, "0");
		if (!ada.has(nama)) break;
		daftar.push(nama);
	}
	return daftar;
}

// ---------- memulihkan ----------

// Mengganti nama database hanya pada pernyataan CREATE DATABASE, USE, dan VIEW.
// Baris data (INSERT) tidak disentuh. Bekerja pada byte (latin1) agar aman untuk UTF-8.
function gantiNamaDb(dari: string, ke: string) {
	const cari = `\`${dari}\``;
	const ganti = `\`${ke}\``;
	const perlu = /^(CREATE DATABASE|USE |\/\*!50001 (CREATE|VIEW))/;
	const ubah = (b: string) => (perlu.test(b) ? b.split(cari).join(ganti) : b);
	let sisa = "";
	return new Transform({
		transform(chunk: Buffer, _enc, cb) {
			sisa += chunk.toString("latin1");
			const baris = sisa.split("\n");
			sisa = baris.pop() ?? "";
			cb(null, Buffer.from(baris.map((b) => `${ubah(b)}\n`).join(""), "latin1"));
		},
		flush(cb) {
			cb(null, Buffer.from(ubah(sisa), "latin1"));
		},
	});
}

async function pulihkanFull(berkas: string) {
	const p = spawn("mysql", mysqlArgs, { env, stdio: ["pipe", "inherit", "inherit"] });
	const selesai = tunggu(p, "mysql");
	const alur =
		TARGET === DB
			? pipeline(createReadStream(berkas), createGunzip(), p.stdin!)
			: pipeline(
					createReadStream(berkas),
					createGunzip(),
					gantiNamaDb(DB, TARGET),
					p.stdin!,
				);
	let galatAlur: unknown = null;
	await alur.catch((e) => {
		galatAlur = e;
	});
	const kode = await selesai;
	if (kode !== 0) throw new Error(`mysql gagal saat memulihkan full backup (kode ${kode})`);
	if (galatAlur) throw galatAlur;
}

async function putarUlang(args: string[]) {
	const a = spawn("mysqlbinlog", args, { stdio: ["ignore", "pipe", "pipe"] });
	const b = spawn("mysql", [...mysqlArgs, "--binary-mode"], {
		env,
		stdio: ["pipe", "inherit", "inherit"],
	});
	let galatA = "";
	a.stderr?.on("data", (d) => {
		galatA += d;
	});
	const keluarA = tunggu(a, "mysqlbinlog");
	const keluarB = tunggu(b, "mysql");
	await pipeline(a.stdout!, b.stdin!).catch(() => {});
	const [ka, kb] = await Promise.all([keluarA, keluarB]);
	if (ka !== 0) throw new Error(`mysqlbinlog gagal (kode ${ka}): ${galatA.trim()}`);
	if (kb !== 0) throw new Error(`mysql gagal saat memutar ulang binlog (kode ${kb})`);
}

async function ringkas(db: string) {
	const conn = await mysql.createConnection({
		host: HOST,
		port: Number(PORT),
		user: USER,
		password: PASS,
		database: db,
		allowPublicKeyRetrieval: true,
	});
	try {
		const [tabel] = await conn.query<mysql.RowDataPacket[]>(
			"SELECT TABLE_NAME AS nama FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME",
			[db],
		);
		const hasil: { tabel: string; baris: number; checksum: string }[] = [];
		for (const t of tabel) {
			const [c] = await conn.query<mysql.RowDataPacket[]>(
				`SELECT COUNT(*) AS n FROM \`${t.nama}\``,
			);
			const [k] = await conn.query<mysql.RowDataPacket[]>(
				`CHECKSUM TABLE \`${t.nama}\``,
			);
			hasil.push({
				tabel: String(t.nama),
				baris: Number(c[0]?.n),
				checksum: String(k[0]?.Checksum),
			});
		}
		return hasil;
	} finally {
		await conn.end();
	}
}

// ---------- alur utama ----------

async function main() {
	if (!USER) {
		throw new Error(
			"Isi DB_RESTORE_USER (dan DB_RESTORE_PASSWORD) di .env: akun yang boleh membuat database dan menulis data. Di Laragon bisa memakai root.",
		);
	}
	if (!/^[A-Za-z0-9_]+$/.test(TARGET)) {
		throw new Error(`Nama database tujuan tidak valid: ${TARGET}`);
	}
	if (TARGET === DB) {
		if (!opsi.timpa) {
			throw new Error(
				`${TARGET} adalah database ASLI. Pemulihan ke sana menimpa isinya; tambahkan --timpa kalau memang itu yang kamu mau.`,
			);
		}
	} else if (!/^renthouse[A-Za-z0-9_]*$/.test(TARGET)) {
		throw new Error(
			`Database tujuan harus berawalan "renthouse" (mis. renthouse_pulih), supaya database lain tidak terhapus karena salah ketik.`,
		);
	}
	if (opsi.sebelum && opsi.sampai) {
		throw new Error("Pilih salah satu: --sebelum atau --sampai.");
	}
	if (opsi["tanpa-binlog"] && (opsi.sebelum || opsi.sampai)) {
		throw new Error("--tanpa-binlog tidak bisa digabung dengan --sebelum / --sampai.");
	}
	const batas = opsi.sampai ? parseWaktu(opsi.sampai) : null;
	if (opsi.sampai && !batas) {
		throw new Error('Format --sampai harus "YYYY-MM-DD HH:MM:SS", mis. "2026-12-21 13:20:00".');
	}

	await fs.mkdir(BASE, { recursive: true });
	const mulai = Date.now();
	const sumber = opsi["dari-r2"] ? await sumberR2() : await sumberLokal();
	try {
		// 1. kejadian yang ingin dihindari
		let kejadian: Kejadian | null = null;
		if (opsi.sebelum) {
			say(`Mencari kejadian "${opsi.sebelum}" di binlog ...`);
			kejadian = await cariKejadian(sumber, new RegExp(opsi.sebelum, "i"));
			if (!kejadian) {
				throw new Error(
					`Tidak ada perintah yang cocok dengan "${opsi.sebelum}" di ${sumber.namaBinlog.length} file binlog yang tersedia. ` +
						"Kalau kejadiannya baru saja terjadi, jalankan dulu backup:binlog supaya binlog yang memuatnya ikut tersalin.",
				);
			}
		}

		// 2. full backup dan rantai binlog
		const full = await pilihFull(sumber, kejadian, batas);
		let rantai: string[] = [];
		if (!opsi["tanpa-binlog"]) {
			rantai = rantaiBinlog(sumber, full.penanda, kejadian ? kejadian.titik.nomor : null);
			if (kejadian && rantai[rantai.length - 1] !== kejadian.file) {
				throw new Error(
					`Rantai binlog putus: dibutuhkan ${full.penanda.file} sampai ${kejadian.file}, tetapi hanya ada ${rantai.length} file berurutan.`,
				);
			}
		}

		say();
		say("Rencana pemulihan");
		say(`  full backup : ${full.nama}`);
		say(`  titik awal  : ${full.penanda.file} posisi ${full.penanda.pos}`);
		say(`  tujuan      : ${TARGET}${TARGET === DB ? "  (DATABASE ASLI, ditimpa)" : ""}`);
		say(
			`  binlog      : ${
				opsi["tanpa-binlog"]
					? "tidak diputar ulang"
					: rantai.length
						? `${rantai.length} file (${rantai[0]} ... ${rantai[rantai.length - 1]})`
						: "tidak ada; hanya kondisi saat full backup yang dipulihkan"
			}`,
		);
		if (kejadian) {
			say(
				`  berhenti    : tepat sebelum "${kejadian.sql}" (${kejadian.file} posisi ${kejadian.titik.pos}${kejadian.waktu ? `, ${fmt(kejadian.waktu)}` : ""})`,
			);
		} else if (opsi.sampai) {
			say(`  berhenti    : pada ${opsi.sampai}`);
		} else {
			say("  berhenti    : di akhir binlog yang tersedia");
		}
		say();

		// 3. siapkan database tujuan
		if (TARGET !== DB) {
			await jalankan("mysql", [...mysqlArgs, "-e", `DROP DATABASE IF EXISTS \`${TARGET}\``]);
		}

		// 4. pulihkan full backup
		const t1 = Date.now();
		say("Memulihkan full backup ...");
		await pulihkanFull(full.berkas);
		const dtFull = Date.now() - t1;
		say(`  selesai dalam ${detik(dtFull)}`);

		// 5. putar ulang binlog
		let dtBinlog = 0;
		if (rantai.length > 0) {
			const t2 = Date.now();
			say("Memutar ulang binlog ...");
			const args = [
				`--start-position=${full.penanda.pos}`,
				...(kejadian ? [`--stop-position=${kejadian.titik.pos}`] : []),
				...(opsi.sampai ? [`--stop-datetime=${opsi.sampai}`] : []),
				"--skip-gtids",
				`--database=${TARGET}`,
				...(TARGET !== DB ? [`--rewrite-db=${DB}->${TARGET}`] : []),
				...rantai.map((n) => path.join(sumber.dirBinlog, n)),
			];
			await putarUlang(args);
			dtBinlog = Date.now() - t2;
			say(`  selesai dalam ${detik(dtBinlog)}`);
		}

		// 6. ringkasan
		const total = Date.now() - mulai;
		say();
		say(`Isi database ${TARGET} setelah pemulihan:`);
		console.table(await ringkas(TARGET));
		say(
			`Total waktu pemulihan: ${detik(total)} (full ${detik(dtFull)}, binlog ${detik(dtBinlog)})`,
		);
		await catat(
			`restore OK ke=${TARGET} full=${full.nama} binlog=${rantai.length} berhenti=${
				kejadian ? `sebelum "${kejadian.sql}"` : (opsi.sampai ?? "akhir")
			} durasi=${detik(total)}`,
		);
	} finally {
		sumber.tutup();
	}
}

main().catch(async (err) => {
	console.error(`\nGAGAL: ${err instanceof Error ? err.message : err}`);
	await catat(`restore GAGAL ${err instanceof Error ? err.message : err}`).catch(() => {});
	process.exitCode = 1;
});