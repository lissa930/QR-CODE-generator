import mysql from "mysql2";
import process from "node:process";
import { existsSync } from "node:fs";

// Online hosts supply these settings, so .env is only needed locally
if (existsSync(".env")) process.loadEnvFile();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: process.env.DB_SSL === "true" ? { minVersion: "TLSv1.2" } : undefined,
});

db.query("SELECT 1", (error) => {
  if (error) console.error("Database connection failed:", error.message);
  else console.log("Connected to QR Code database!");
});

export default db;