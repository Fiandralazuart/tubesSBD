import dotenv from "dotenv";

dotenv.config();

export const PORT = Number(process.env.PORT || 3000);
export const JWT_SECRET = process.env.JWT_SECRET || "";
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";

export const CLOUDINARY_CLOUD_NAME: string = process.env.CLOUDINARY_CLOUD_NAME || ""
export const CLOUDINARY_API_KEY: string = process.env.CLOUDINARY_API_KEY || ""
export const CLOUDINARY_API_SECRET: string = process.env.CLOUDINARY_API_SECRET || ""

