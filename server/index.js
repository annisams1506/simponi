require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const app = express();

// Set the database path directly
const dbPath = path.join(__dirname, "db.sqlite");
const db = new sqlite3.Database(dbPath);

app.use(cors());
app.use(express.json());

// serve uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);
app.use("/uploads", express.static(uploadDir));

/* ================= AUTH ================= */
function auth(req, res, next) {
  const h = req.headers.authorization;
  if (!h) {
    console.log(`[AUTH] Missing authorization header for ${req.method} ${req.path}`);
    return res.sendStatus(401);
  }

  console.log(`[AUTH] Authorization header present (first 30 chars): ${h.slice(0,30)}...`);
  const token = h.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.log('[AUTH] JWT verify failed:', err && err.message);
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  });
}

/* ================= MULTER ================= */
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

/* ================= LOGIN ================= */
app.post("/api/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username = ?",
    [username],
    async (err, u) => {
      if (!u) return res.status(401).json({ message: "Login gagal" });

      const ok = await bcrypt.compare(password, u.password);
      if (!ok) return res.status(401).json({ message: "Login gagal" });

      const token = jwt.sign(
        { id: u.id, role: u.role },
        process.env.JWT_SECRET,
        { expiresIn: "2h" }
      );

      res.json({
        token,
        user: { id: u.id, username: u.username, role: u.role }
      });
    }
  );
});

/* ================= FILE UPLOAD ================= */
app.post(
  "/api/magangs/:id/files",
  auth,
  upload.single("file"),
  (req, res) => {
    const magangId = req.params.id;
    const { title, file_type } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    db.run(
      `INSERT INTO files
       (magang_id, name, filename, path, type, size, simulated)
       VALUES (?,?,?,?,?,?,0)`,
      [
        magangId,
        title || file.originalname,
        file.originalname,
        file.filename,
        file_type || "lainnya",
        file.size
      ],
      function (err) {
        if (err) {
          console.error("DB error:", err);
          return res.status(500).json({ message: "DB error" });
        }

        res.json({
          id: this.lastID,
          magang_id: magangId,
          name: title || file.originalname,
          type: file_type,
          uploaded_at: new Date().toISOString(),
          size: file.size
        });
      }
    );
  }
);

/* ================= FILE LIST ================= */
app.get("/api/magangs/:id/files", auth, (req, res) => {
  db.all(
    "SELECT * FROM files WHERE magang_id = ? ORDER BY uploaded_at DESC",
    [req.params.id],
    (err, rows) => {
      if (err) return res.json([]);
      res.json(rows);
    }
  );
});

/* ================= DOWNLOAD ================= */
app.get("/api/magangs/:magangId/files/:fileId", auth, (req, res) => {
  db.get(
    "SELECT * FROM files WHERE id = ?",
    [req.params.fileId],
    (err, file) => {
      if (!file) return res.sendStatus(404);
      const fullPath = path.join(uploadDir, file.path);
      res.download(fullPath, file.filename);
    }
  );
});

/* ================= FETCH INTERNSHIP DATA ================= */
app.get("/api/magang/me", auth, (req, res) => {
  const userId = req.user.id;
  console.log("Fetching internship data for user_id:", userId);

  db.get(
    "SELECT * FROM magang WHERE user_id = ?",
    [userId],
    (err, row) => {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ message: "DB error" });
      }
      if (!row) return res.status(404).json({ message: "No internship found" });

      res.json(row);
    }
  );
});

/* ================= SYNC FILE METADATA ================= */
app.post("/api/magangs/:id/files/metadata", auth, (req, res) => {
  const magangId = req.params.id;
  const files = req.body;

  if (!Array.isArray(files) || files.length === 0) {
    return res.status(400).json({ message: "No files to sync" });
  }

  const placeholders = files.map(() => "(?, ?, ?, ?, ?, 1)").join(", ");
  const values = files.flatMap((f) => [
    magangId,
    f.name,
    f.name, // filename
    "", // path (not available for simulated files)
    f.type,
    f.size
  ]);

  db.run(
    `INSERT INTO files (magang_id, name, filename, path, type, size, simulated) VALUES ${placeholders}`,
    values,
    function (err) {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      res.json({ message: "Files synced successfully", count: this.changes });
    }
  );
});
/* ================= MAGANG ROUTES ================= */
app.get("/api/magang", auth, (req, res) => {
  console.log(`[MAGANG] GET /api/magang - user_id=${req.user?.id} role=${req.user?.role}`);
  db.all("SELECT * FROM magang ORDER BY tanggal_terima DESC", [], (err, rows) => {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({ message: "DB error" });
    }
    res.json(rows);
  });
});

app.post("/api/magang", auth, (req, res) => {
  console.log(`[MAGANG] POST /api/magang - user_id=${req.user?.id} body=${JSON.stringify(req.body)}`);
  const { nama, nim, universitas, jurusan, tanggal_terima, start_date, end_date, status, catatan } = req.body;
  const userId = req.user.id;
  db.run(
    `INSERT INTO magang (nama,nim,universitas,jurusan,tanggal_terima,start_date,end_date,status,catatan,user_id)
     VALUES (?,?,?,?,?,?,?,?,?,?)`,
    [nama, nim, universitas, jurusan, tanggal_terima, start_date, end_date, status || "accepted", catatan || "", userId],
    function (err) {
      if (err) {
        console.error("DB error:", err);
        return res.status(500).json({ message: "DB error" });
      }

      const magangId = this.lastID;

      // If nim provided, try to find or create a mahasiswa user and link it
      if (nim && nim.toString().trim()) {
        db.get("SELECT * FROM users WHERE username = ?", [nim], (err, userRow) => {
          if (err) {
            console.error("DB error:", err);
            return res.status(500).json({ message: "DB error" });
          }

          if (userRow) {
            // link existing user to magang
            db.run("UPDATE magang SET user_id = ? WHERE id = ?", [userRow.id, magangId], (err2) => {
              if (err2) {
                console.error("DB error:", err2);
                return res.status(500).json({ message: "DB error" });
              }
              db.get("SELECT * FROM magang WHERE id = ?", [magangId], (err3, row) => {
                if (err3) {
                  console.error("DB error:", err3);
                  return res.status(500).json({ message: "DB error" });
                }
                res.json({ ...row, userCreated: false, username: userRow.username });
              });
            });
          } else {
            // create new mahasiswa account with username = nim and password = nim
            bcrypt.hash(nim.toString(), 10, (errHash, hashed) => {
              if (errHash) {
                console.error("Hash error:", errHash);
                return res.status(500).json({ message: "Hash error" });
              }
              db.run("INSERT INTO users (username, password, role) VALUES (?,?,?)", [nim, hashed, "mahasiswa"], function (errIns) {
                if (errIns) {
                  console.error("DB error:", errIns);
                  return res.status(500).json({ message: "DB error" });
                }
                const newUserId = this.lastID;
                db.run("UPDATE magang SET user_id = ? WHERE id = ?", [newUserId, magangId], (errUp) => {
                  if (errUp) {
                    console.error("DB error:", errUp);
                    return res.status(500).json({ message: "DB error" });
                  }
                  db.get("SELECT * FROM magang WHERE id = ?", [magangId], (errGet, row) => {
                    if (errGet) {
                      console.error("DB error:", errGet);
                      return res.status(500).json({ message: "DB error" });
                    }
                    // Return credentials (username/password) to the admin UI so the admin can share them
                    res.json({ ...row, userCreated: true, username: nim, password: nim });
                  });
                });
              });
            });
          }
        });
      } else {
        // No nim provided - just return the created record
        db.get("SELECT * FROM magang WHERE id = ?", [magangId], (err, row) => {
          if (err) {
            console.error("DB error:", err);
            return res.status(500).json({ message: "DB error" });
          }
          res.json(row);
        });
      }
    }
  );
});

app.put("/api/magang/:id", auth, (req, res) => {
  console.log(`[MAGANG] PUT /api/magang/${req.params.id} - user_id=${req.user?.id} body=${JSON.stringify(req.body)}`);
  const fields = req.body;
  const keys = Object.keys(fields);
  if (keys.length === 0) return res.status(400).json({ message: "No fields to update" });
  const sets = keys.map(k => `${k} = ?`).join(", ");
  const values = keys.map(k => fields[k]);
  values.push(req.params.id);
  db.run(`UPDATE magang SET ${sets} WHERE id = ?`, values, function (err) {
    if (err) {
      console.error("DB error:", err);
      return res.status(500).json({ message: "DB error" });
    }
    res.json({ success: true, changes: this.changes });
  });
});

// Permanently delete magang and its files
app.delete("/api/magang/:id", auth, (req, res) => {
  const id = req.params.id;
  db.all("SELECT * FROM files WHERE magang_id = ?", [id], (err, files) => {
    if (err) return res.status(500).json({ message: "DB error" });

    // delete files from disk (best-effort)
    const promises = (files || []).map(f => new Promise((resolve) => {
      const fullPath = path.join(uploadDir, f.path || f.filename);
      fs.unlink(fullPath, () => resolve()); // ignore unlink errors
    }));

    Promise.all(promises).then(() => {
      db.run("DELETE FROM files WHERE magang_id = ?", [id], function (err2) {
        if (err2) return res.status(500).json({ message: "DB error" });
        db.run("DELETE FROM magang WHERE id = ?", [id], function (err3) {
          if (err3) return res.status(500).json({ message: "DB error" });
          res.json({ success: true });
        });
      });
    });
  });
});

// Create a ZIP of all files for a magang and stream it
app.get("/api/magangs/:id/files/zip", auth, (req, res) => {
  const id = req.params.id;
  db.all("SELECT * FROM files WHERE magang_id = ?", [id], (err, files) => {
    if (err) return res.status(500).json({ message: "DB error" });

    const archiver = require('archiver');
    res.setHeader('Content-Disposition', `attachment; filename=magang_${id}_files.zip`);
    res.setHeader('Content-Type', 'application/zip');

    const archive = archiver('zip', { zlib: { level: 9 } });
    archive.on('error', (archiveErr) => {
      console.error('Archive error:', archiveErr);
      if (!res.headersSent) res.status(500).json({ message: 'Archive error' });
    });
    archive.pipe(res);

    if (!files || files.length === 0) {
      archive.finalize();
      return;
    }

    files.forEach(f => {
      const filePath = path.join(uploadDir, f.path || f.filename);
      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: f.filename || f.name || path.basename(filePath) });
      }
    });

    archive.finalize();
  });
});
/* ================= START ================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
  console.log(`🚀 Backend running http://localhost:${PORT}`)
);
