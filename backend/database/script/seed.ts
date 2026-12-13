import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";

dotenv.config();

async function main() {
	const connection = await mysql.createConnection({
		host: process.env.DB_HOST,
		port: Number(process.env.DB_PORT || 3306),
		user: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
		database: process.env.DB_NAME,
		multipleStatements: true,
		allowPublicKeyRetrieval: true,
	});

	try {
		const sql = await fs.readFile(path.resolve("database/seed.sql"), "utf8");

		await connection.query(sql);

		console.log("Seed berhasil dijalankan!");
	} finally {
		await connection.end();
	}
}

main().catch((error) => {
	console.error("Seed gagal:", error);
	process.exitCode = 1;
});
