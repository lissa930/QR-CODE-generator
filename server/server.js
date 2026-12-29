import express from "express";
import cors from "cors";
import db from "./dbb.js";
import process from "node:process";
import authRoutes, { requireAuth } from "./auth.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "QR Profile backend is running!",
  });
});


// Form field names and their matching database columns (same order)
const FIELDS = ["fullName", "displayName", "bio", "phone", "email", "whatsapp",
  "company", "jobTitle", "industry", "businessEmail", "linkedin", "tiktok",
  "facebook", "instagram"];
const COLUMNS = ["full_name", "display_name", "bio", "phone", "email",
  "whatsapp", "company", "job_title", "industry", "business_email",
  "linkedin", "tiktok", "facebook", "instagram"];

// The logged-in user's own profile ID (null if they have none)
app.get("/api/me/profile", requireAuth, (req, res) => {
  db.query("SELECT id FROM profiles WHERE user_id = ?", [req.userId], (error, rows) => {
    if (error) return res.status(500).json({ message: "Unable to check profile." });
    res.json({ profileId: rows[0]?.id ?? null });
  });
});

// Create: logged-in users only, one profile each
app.post("/api/profiles", requireAuth, (req, res) => {
  const sql = `INSERT INTO profiles (${COLUMNS.join(", ")}, user_id)
    VALUES (${"?, ".repeat(COLUMNS.length)}?)`;
  const values = [...FIELDS.map((f) => req.body[f]), req.userId];

  db.query(sql, values, (error, result) => {
    if (error?.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "You already have a profile." });
    }
    if (error) {
      console.error("Database error:", error);
      return res.status(500).json({ message: "Unable to save profile." });
    }
    res.status(201).json({ profileId: result.insertId });
  });
});

app.get("/api/profiles/:id", (req, res) => {
  const profileId = req.params.id;

  const sql = "SELECT * FROM profiles WHERE id = ?";

  db.query(sql, [profileId], (error, results) => {
    if (error) {
      console.error("Database error:", error);

      return res.status(500).json({
        message: "Unable to retrieve profile."
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Profile not found."
      });
    }

    res.status(200).json({
      message: "Profile retrieved successfully!",
      profile: results[0]
    });
  });
});

// Update: only the owner (user_id must match)
app.put("/api/profiles/:id", requireAuth, (req, res) => {
  const sql = `UPDATE profiles SET ${COLUMNS.map((c) => `${c} = ?`).join(", ")}
    WHERE id = ? AND user_id = ?`;
  const values = [...FIELDS.map((f) => req.body[f]), req.params.id, req.userId];

  db.query(sql, values, (error, result) => {
    if (error) {
      console.error("Database error:", error);
      return res.status(500).json({ message: "Unable to update profile." });
    }
    if (result.affectedRows === 0) {
      return res.status(403).json({ message: "You can only edit your own profile." });
    }
    res.json({ profileId: req.params.id });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});