import express from "express";
import cors from "cors";
import router from "./routes/api";

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/api/health", (_req, res) => {
	res.status(200).json({
		success: true,
		message: "RentHouse API is running",
		timestamp: new Date().toISOString(),
	});
});

app.get("/api", router);

app.get("/", (_req, res) => {
	res.status(200).json({
		success: true,
		message: "Welcome to RentHouse API",
	});
});

export default app;
