import express from "express";
import pengunaApi from "./pengguna.api";
import authApi from "./auth.api";

const router = express.Router();

router.use("/auth", authApi);
router.use("/pengguna", pengunaApi);

export default router;
