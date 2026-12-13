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
		multipleStatements: true,
		allowPublicKeyRetrieval: true,
	});

	try {
		const sql = await fs.readFile(path.resolve("database/schema.sql"), "utf8");

		await connection.query(sql);

		console.log("Database dan tabel berhasil dibuat!");
	} finally {
		await connection.end();
	}
}

main().catch((error) => {
	console.error("Schema gagal:", error);
	process.exitCode = 1;
});
