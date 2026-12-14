import express from "express";
import pengunaApi from "./pengguna.api";
import authApi from "./auth.api";
import rumahApi from "./rumah.api";
import sewaApi from "./sewa.api";

const router = express.Router();

router.use("/auth", authApi);
router.use("/pengguna", pengunaApi);
router.use("/rumah", rumahApi);
router.use("/sewa", sewaApi);

export default router;
