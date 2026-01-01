const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../db.sqlite');
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READWRITE, (err) => {
  if (err) return console.error('Error opening DB:', err);
  console.log('Connected to DB:', dbPath);
});

// Update rows where user_id is NULL to default user (1)
db.run('UPDATE magang SET user_id = 1 WHERE user_id IS NULL', function(err) {
  if (err) return console.error('Update error:', err);
  console.log('Rows updated:', this.changes);
  db.all('SELECT id, nama, user_id FROM magang ORDER BY id LIMIT 10', [], (e, rows) => {
    if (e) console.error(e);
    else console.log('Sample rows:', rows);
    db.close();
  });
});