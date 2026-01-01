const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const dbPath = path.resolve(__dirname, '../db.sqlite');
const outPath = path.resolve(__dirname, '..', 'db_check.json');

(async () => {
  try {
    console.log('OPEN DB AT', dbPath);
    const db = new sqlite3.Database(dbPath);

    db.all('SELECT id,username,role FROM users ORDER BY id DESC LIMIT 50', (e, rows) => {
      if (e) throw e;

      db.all('SELECT id,username,role FROM users WHERE username GLOB "[0-9]*" ORDER BY id DESC LIMIT 50', (err, nums) => {
        if (err) throw err;

        const out = { latest: rows, numeric: nums };
        fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
        console.log('WROTE', outPath);
        db.close();
      });
    });
  } catch (err) {
    console.error('SCRIPT_ERR', err);
    try { fs.writeFileSync(outPath, JSON.stringify({ error: err.message }, null, 2)); } catch(e){}
    process.exit(1);
  }
})();
