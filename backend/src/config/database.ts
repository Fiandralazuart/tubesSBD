import mysql from "mysql2/promise";
import dotenv from "dotenv";

dotenv.config();

const commonConfig = {
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true,
};

export const adminPool = mysql.createPool({
  ...commonConfig,
  user: process.env.DB_ADMIN_USER,
  password: process.env.DB_ADMIN_PASSWORD,
});

export const pemilikPool = mysql.createPool({
  ...commonConfig,
  user: process.env.DB_PEMILIK_USER,
  password: process.env.DB_PEMILIK_PASSWORD,
});

export const penyewaPool = mysql.createPool({
  ...commonConfig,
  user: process.env.DB_PENYEWA_USER,
  password: process.env.DB_PENYEWA_PASSWORD,
});

export const authPool = mysql.createPool({
  ...commonConfig,
  user: process.env.DB_AUTH_USER,
  password: process.env.DB_AUTH_PASSWORD,
});
