import pool from "./database";

async function testConnection() {
	try {
		const [rows] = await pool.query("SELECT 1 AS status");

		console.log("Database berhasil terhubung!");
		console.log(rows);
	} catch (error) {
		console.error("Database gagal terhubung:", error);
	} finally {
		await pool.end();
	}
}

testConnection();
