import mysql from "mysql2/promise";
import dotenv from "dotenv";
import fs from "node:fs/promises";
import path from "node:path";
import bcrypt from "bcrypt";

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
		const sqlPath = path.resolve("database/seed.sql");
		let sql = await fs.readFile(sqlPath, "utf8");

		const hashedPassword = await bcrypt.hash("Udinkicau12", 10);

		sql = sql.replaceAll(
			"$2b$10$GANTI_DENGAN_HASH_BCRYPT_VALID",
			hashedPassword,
		);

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
