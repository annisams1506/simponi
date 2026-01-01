require("dotenv").config();
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const path = require("path");

// Set the database path directly
const dbPath = path.join(__dirname, "db.sqlite");
const db = new sqlite3.Database(dbPath);

(async () => {
  db.serialize(async () => {
    // USERS
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role TEXT
      )
    `);

    // MAGANG
    db.run(`
      CREATE TABLE IF NOT EXISTS magang (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nama TEXT,
        nim TEXT,
        universitas TEXT,
        jurusan TEXT,
        tanggal_terima TEXT,
        start_date TEXT,
        end_date TEXT,
        status TEXT,
        catatan TEXT,
        user_id INTEGER DEFAULT 1 -- Add user_id column with a default value
      )
    `);

    // SETTINGS (key-value) - used for session invalidation (auth_valid_since)
    db.run(`
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY,
        value TEXT
      )
    `);

    // ensure default auth_valid_since exists (0 means allow all tokens)
    db.run(`INSERT OR IGNORE INTO settings (key, value) VALUES ('auth_valid_since', '0')`);

    // FILES table to store uploaded files (and simulated entries)
    db.run(`
      CREATE TABLE IF NOT EXISTS files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        magang_id INTEGER,
        name TEXT,
        filename TEXT,
        path TEXT,
        type TEXT,
        uploaded_at TEXT,
        size INTEGER,
        simulated INTEGER DEFAULT 0
      )
    `);

    const adminPass = await bcrypt.hash("admin123", 10);
    const studentPass = await bcrypt.hash("user123", 10);

    db.run(
      `INSERT OR IGNORE INTO users (username,password,role) VALUES (?,?,?)`,
      ["admin", adminPass, "admin"]
    );

    db.run(
      `INSERT OR IGNORE INTO users (username,password,role) VALUES (?,?,?)`,
      ["mahasiswa", studentPass, "mahasiswa"]
    );

    console.log("✅ DB siap");
    console.log("Login:");
    console.log("admin / admin123");
    console.log("mahasiswa / user123");

    db.close();
  });
})();
