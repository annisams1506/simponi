const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

const filenameOnDisk = 'testfile-download-' + Date.now() + '.txt';
const diskPath = path.join(uploadDir, filenameOnDisk);
fs.writeFileSync(diskPath, 'Test download file content ' + new Date().toISOString());

const dbPath = path.join(__dirname, '..', 'db.sqlite');
const db = new sqlite3.Database(dbPath);

const magangId = process.argv[2] || 2; // default magang id 2
const name = 'testfile-download.txt';
const filesize = fs.statSync(diskPath).size;
const uploaded_at = new Date().toISOString();

db.run(`INSERT INTO files (magang_id, name, filename, path, type, uploaded_at, size, simulated) VALUES (?,?,?,?,?,?,?,0)`,
  [magangId, name, filenameOnDisk, filenameOnDisk, 'laporan', uploaded_at, filesize], function(err) {
    if (err) {
      console.error('DB insert error', err);
      process.exit(1);
    }
    console.log('Inserted file id', this.lastID, 'for magang', magangId, 'filenameOnDisk', filenameOnDisk);
    db.close();
  });