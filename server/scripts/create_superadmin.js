const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcrypt');
const path = require('path');

const dbPath = path.join(__dirname, '..', 'db.sqlite');
const db = new sqlite3.Database(dbPath);

(async () => {
  try {
    const username = 'kridoz';
    const plain = 'kridoz123';
    const role = 'superadmin';
    const hashed = await bcrypt.hash(plain, 10);

    db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
      if (err) {
        console.error('DB error:', err);
        db.close();
        process.exit(1);
      }

      if (row) {
        db.run('UPDATE users SET password = ?, role = ? WHERE username = ?', [hashed, role, username], function (uerr) {
          if (uerr) console.error('Update error:', uerr);
          else console.log(`Updated user ${username} (role=${role})`);
          db.close();
        });
      } else {
        db.run('INSERT INTO users (username, password, role) VALUES (?,?,?)', [username, hashed, role], function (ierr) {
          if (ierr) console.error('Insert error:', ierr);
          else console.log(`Created user ${username} with password ${plain} (role=${role})`);
          db.close();
        });
      }
    });
  } catch (e) {
    console.error('Error:', e);
    db.close();
    process.exit(1);
  }
})();
