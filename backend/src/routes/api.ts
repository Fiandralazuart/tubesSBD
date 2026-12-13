import express from "express";
import pengunaApi from "./pengguna.api";

const router = express.Router();

router.use("/pengguna", pengunaApi);

export default router;
