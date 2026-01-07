const express = require("express");
const cors = require("cors");
const mysql = require("mysql2");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const app = express();
const PORT = 5000;

// ====== MIDDLEWARES ======
app.use(cors());
app.use(express.json());

// ====== ADMIN CONFIG (from .env) ======
const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-this";

// ====== MYSQL CONNECTION (XAMPP) ======
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "online_results",
  port: 3306,
});

// ====== AUTH MIDDLEWARE (JWT) ======
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "").trim();

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { username: 'admin', iat, exp }
    return next();
  } catch (err) {
    return res.status(401).json({ message: "Unauthorized" });
  }
}

// ====== ROUTES ======

app.get("/", (req, res) => {
  res.send("API running...");
});

// --- Admin login (plain password from .env + JWT) ---
app.post("/api/login", async (req, res) => {
  const { username, password } = req.body;

  if (username !== ADMIN_USER || password !== ADMIN_PASSWORD) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  try {
    // create JWT token (2 hours expiry)
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "2h" });
    return res.json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Login error" });
  }
});

// --- Search result API (student side, NO auth) ---
app.get("/api/results/search", (req, res) => {
  const { exam, year, index } = req.query;

  if (!exam || !year || !index) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const sql =
    "SELECT * FROM results WHERE exam = ? AND year = ? AND index_no = ?";

  db.query(sql, [exam, year, index], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }

    if (results.length === 0) {
      return res.status(404).json({ message: "Result not found" });
    }

    res.json(results[0]);
  });
});

// --- Get ALL results (admin only) ---
app.get("/api/results", requireAuth, (req, res) => {
  const sql = `
    SELECT 
      id,
      exam,
      year,
      index_no,
      student_name,
      photo_url,
      subject1,
      subject1_mark,
      subject2,
      subject2_mark,
      subject3,
      subject3_mark,
      total,
      result_status
    FROM results
    ORDER BY year DESC, exam, index_no
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json(rows);
  });
});

// --- Add result API (admin only) ---
app.post("/api/results", requireAuth, (req, res) => {
  const {
    exam,
    year,
    index_no,
    student_name,
    photo_url,
    subject1,
    subject1_mark,
    subject2,
    subject2_mark,
    subject3,
    subject3_mark,
    total,
    result_status,
  } = req.body;

  // basic validation
  if (
    !exam ||
    year === undefined ||
    year === null ||
    !index_no ||
    !student_name ||
    total === undefined ||
    total === null ||
    !result_status
  ) {
    return res
      .status(400)
      .json({ message: "Missing required fields for result record" });
  }

  const yearNum = Number(year);
  const totalNum = Number(total);

  if (Number.isNaN(yearNum) || yearNum < 2000) {
    return res.status(400).json({ message: "Invalid year value" });
  }

  if (Number.isNaN(totalNum) || totalNum <= 0) {
    return res.status(400).json({ message: "Invalid total mark" });
  }

  // ---- DUPLICATE INDEX CHECK (index_no overall unique) ----
  const checkSql = "SELECT id FROM results WHERE index_no = ?";
  db.query(checkSql, [index_no], (checkErr, checkRows) => {
    if (checkErr) {
      console.error(checkErr);
      return res.status(500).json({ message: "Database error" });
    }

    if (checkRows.length > 0) {
      return res
        .status(400)
        .json({ message: "Index number already exists" });
    }

    // if no duplicate, insert
    const sql = `
      INSERT INTO results (
        exam, year, index_no, student_name, photo_url,
        subject1, subject1_mark,
        subject2, subject2_mark,
        subject3, subject3_mark,
        total, result_status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        exam,
        yearNum,
        index_no,
        student_name,
        photo_url,
        subject1,
        subject1_mark || 0,
        subject2,
        subject2_mark || 0,
        subject3,
        subject3_mark || 0,
        totalNum,
        result_status,
      ],
      (err, result) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        res.status(201).json({ message: "Result added", id: result.insertId });
      }
    );
  });
});

// --- Update result (admin only) ---
app.put("/api/results/:id", requireAuth, (req, res) => {
  const { id } = req.params;

  const {
    exam,
    year,
    index_no,
    student_name,
    photo_url,
    subject1,
    subject1_mark,
    subject2,
    subject2_mark,
    subject3,
    subject3_mark,
    total,
    result_status,
  } = req.body;

  if (
    !exam ||
    year === undefined ||
    year === null ||
    !index_no ||
    !student_name ||
    total === undefined ||
    total === null ||
    !result_status
  ) {
    return res
      .status(400)
      .json({ message: "Missing required fields for result record" });
  }

  const yearNum = Number(year);
  const totalNum = Number(total);

  if (Number.isNaN(yearNum) || yearNum < 2000) {
    return res.status(400).json({ message: "Invalid year value" });
  }

  if (Number.isNaN(totalNum) || totalNum <= 0) {
    return res.status(400).json({ message: "Invalid total mark" });
  }

  // ---- DUPLICATE INDEX CHECK (exclude current id) ----
  const checkSql =
    "SELECT id FROM results WHERE index_no = ? AND id <> ?";
  db.query(checkSql, [index_no, id], (checkErr, checkRows) => {
    if (checkErr) {
      console.error(checkErr);
      return res.status(500).json({ message: "Database error" });
    }

    if (checkRows.length > 0) {
      return res
        .status(400)
        .json({ message: "Index number already exists" });
    }

    const sql = `
      UPDATE results
      SET
        exam = ?,
        year = ?,
        index_no = ?,
        student_name = ?,
        photo_url = ?,
        subject1 = ?,
        subject1_mark = ?,
        subject2 = ?,
        subject2_mark = ?,
        subject3 = ?,
        subject3_mark = ?,
        total = ?,
        result_status = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        exam,
        yearNum,
        index_no,
        student_name,
        photo_url,
        subject1,
        subject1_mark || 0,
        subject2,
        subject2_mark || 0,
        subject3,
        subject3_mark || 0,
        totalNum,
        result_status,
        id,
      ],
      (err) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ message: "Database error" });
        }
        res.json({ message: "Result updated" });
      }
    );
  });
});

// --- Delete result (admin only) ---
app.delete("/api/results/:id", requireAuth, (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM results WHERE id = ?";

  db.query(sql, [id], (err) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    res.json({ message: "Result deleted" });
  });
});

// ====== START SERVER ======
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});