import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import fs from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { createGzip } from "node:zlib";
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
}

async function binlogBackup() {
	await fs.mkdir(BINLOG, { recursive: true });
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
		const closed = names.slice(0, -1);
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
		await log(`binlog OK +${todo.length} file`);
	} finally {
		await conn.end();
	}
}

async function main() {
	await fs.mkdir(BASE, { recursive: true });
	const mode = process.argv[2];

	if (mode === "full") await fullBackup();
	else if (mode === "binlog") await binlogBackup();
	else {
		console.log("Pemakaian: npm run backup:full | npm run backup:binlog");
		process.exitCode = 1;
	}
}

main().catch(async (err) => {
	console.error(err);
	await log(`GAGAL ${err.message}`).catch(() => {});
	process.exitCode = 1;
});