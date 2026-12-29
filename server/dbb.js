import mysql from "mysql2";
import process from "node:process";

process.loadEnvFile();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((error) => {
    if (error) {
        console.error("MySQL connection failed:", error);
        return;
    }

    console.log("Connected to QR Code database!");
});

export default db;
