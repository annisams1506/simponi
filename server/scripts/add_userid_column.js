const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../db.sqlite');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
  if (err) return console.error('Error opening DB:', err);
  console.log('Connected to DB:', dbPath);
});

db.serialize(() => {
  // Add user_id column (SQLite allows ADD COLUMN)
  db.run('ALTER TABLE magang ADD COLUMN user_id INTEGER DEFAULT 1', (err) => {
    if (err) {
      console.error('ALTER TABLE error (may already exist):', err.message);
    } else {
      console.log('user_id column added (or ALTER ran).');
    }

    // Ensure all rows have user_id = 1 if NULL
    db.run('UPDATE magang SET user_id = 1 WHERE user_id IS NULL', function(err) {
      if (err) return console.error('Update error:', err.message);
      console.log('Rows updated to set user_id=1 where NULL:', this.changes);

      db.all('SELECT id, nama, user_id FROM magang ORDER BY id LIMIT 10', [], (e, rows) => {
        if (e) console.error(e.message);
        else console.log('Sample rows:', rows);
        db.close();
      });
    });
  });
});