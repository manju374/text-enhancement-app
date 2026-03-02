import express from "express";
import cors from "cors";
import helmet from "helmet";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import multer from "multer";
import fetch from "node-fetch";
import dotenv from "dotenv";
import { OpenAI } from "openai";
import { pool } from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Unauthorized" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Invalid token" });
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin")
    return res.status(403).json({ message: "Admin only" });
  next();
};

const readabilityScore = (text) => {
  const sentences = text.split(/[.!?]/).length;
  const words = text.split(/\s+/).length;
  const syllables = words * 1.5;
  return (
    206.835 -
    1.015 * (words / sentences) -
    84.6 * (syllables / words)
  ).toFixed(2);
};

app.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);

  await pool.query(
    "INSERT INTO users (name,email,password) VALUES ($1,$2,$3)",
    [name, email, hashed]
  );

  res.json({ message: "Registered successfully" });
});

app.post("/login", async (req, res) => {
  const { email, password } = req.body;
  const user = await pool.query(
    "SELECT * FROM users WHERE email=$1",
    [email]
  );

  if (!user.rows.length)
    return res.status(400).json({ message: "User not found" });

  const valid = await bcrypt.compare(
    password,
    user.rows[0].password
  );

  if (!valid)
    return res.status(400).json({ message: "Invalid password" });

  const token = jwt.sign(
    {
      id: user.rows[0].id,
      role: user.rows[0].role,
    },
    process.env.JWT_SECRET
  );

  res.json({ token });
});

app.post("/enhance", authenticate, upload.single("file"), async (req, res) => {

  let text = req.body.text;
  const tone = req.body.tone;
  const save = req.body.save === "true";

  if (req.file) {
    text = req.file.buffer.toString();
  }

  // FREE Grammar API
  const response = await fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded"
    },
    body: new URLSearchParams({
      text: text,
      language: "en-US"
    })
  });

  const data = await response.json();

  let enhanced = text;

  data.matches.forEach(match => {
    if (match.replacements.length > 0) {
      enhanced = enhanced.replace(match.context.text, match.replacements[0].value);
    }
  });

  // Simple tone adjustment
  if (tone === "formal") {
    enhanced = enhanced.replace(/hey|bro|cool/gi, "regarding");
  }

  if (tone === "academic") {
    enhanced = "In conclusion, " + enhanced;
  }

  const wordCount = enhanced.split(/\s+/).length;
  const charCount = enhanced.length;
  const readability = readabilityScore(enhanced);

  if (save) {
    await pool.query(
      `INSERT INTO history 
      (user_id,original_text,enhanced_text,tone,word_count,character_count,readability_score)
      VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        req.user.id,
        text,
        enhanced,
        tone,
        wordCount,
        charCount,
        readability,
      ]
    );
  }

  res.json({
    original: text,
    enhanced,
    wordCount,
    charCount,
    readability,
  });
});

app.get("/history", authenticate, async (req, res) => {
  const result = await pool.query(
    "SELECT * FROM history WHERE user_id=$1 ORDER BY created_at DESC",
    [req.user.id]
  );
  res.json(result.rows);
});

app.get("/admin/stats", authenticate, isAdmin, async (req, res) => {
  const users = await pool.query("SELECT COUNT(*) FROM users");
  const texts = await pool.query("SELECT COUNT(*) FROM history");
  const tone = await pool.query(
    "SELECT tone, COUNT(*) FROM history GROUP BY tone ORDER BY count DESC LIMIT 1"
  );

  res.json({
    totalUsers: users.rows[0].count,
    totalTexts: texts.rows[0].count,
    mostUsedTone: tone.rows[0]?.tone || "None",
  });
});

app.listen(process.env.PORT, () =>
  console.log("Server running")
);