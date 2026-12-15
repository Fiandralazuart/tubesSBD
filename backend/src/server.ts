import dotenv from "dotenv";
import app from "./app";
import { authPool } from "./config/database";

dotenv.config();

const PORT = Number(process.env.PORT || 3000);

async function startServer() {
	try {
		const connection = await authPool.getConnection();

		console.log("Database connected successfully!");

		connection.release();

		app.listen(PORT, () => {
			console.log(`RentHouse API running on http://localhost:${PORT}`);
		});
	} catch (error) {
		console.error("Failed to connect to database:", error);
		await authPool.end();
		process.exit(1);
	}
}

startServer();
