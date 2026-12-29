import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./dbb.js";
import process from "node:process";

process.loadEnvFile(); // reads JWT_SECRET from your .env file
const SECRET = process.env.JWT_SECRET;
if (!SECRET) throw new Error("Add JWT_SECRET to your .env file");

const router = express.Router();

const query = (sql, values) =>
  new Promise((resolve, reject) => {
    db.query(sql, values, (error, result) =>
      error ? reject(error) : resolve(result)
    );
  });

const createToken = (userId) =>
  jwt.sign({ userId }, SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  if (!email.includes("@") || password.length < 8) {
    return res.status(400).json({
      message: "Enter a valid email and a password of 8+ characters.",
    });
  }

  try {
    const hash = await bcrypt.hash(password, 10); // never store plain passwords
    const result = await query(
      "INSERT INTO users (email, password_hash) VALUES (?, ?)",
      [email, hash]
    );
    res.status(201).json({ token: createToken(result.insertId) });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "That email is already registered." });
    }
    console.error(error);
    res.status(500).json({ message: "Unable to register." });
  }
});

router.post("/login", async (req, res) => {
  const email = String(req.body.email || "").trim().toLowerCase();
  const password = String(req.body.password || "");

  try {
    const users = await query("SELECT * FROM users WHERE email = ?", [email]);
    const ok =
      users.length > 0 &&
      (await bcrypt.compare(password, users[0].password_hash));

    if (!ok) {
      return res.status(401).json({ message: "Wrong email or password." });
    }
    res.json({ token: createToken(users[0].id) });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to log in." });
  }
});

// Use on routes that only logged-in users may call
export function requireAuth(req, res, next) {
  const token = (req.headers.authorization || "").replace("Bearer ", "");

  try {
    req.userId = jwt.verify(token, SECRET).userId;
    next();
  } catch {
    res.status(401).json({ message: "Please log in." });
  }
}

export default router;