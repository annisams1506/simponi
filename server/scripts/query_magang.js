const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// Correct path to the database file
const dbPath = path.join(__dirname, "../db.sqlite");

// Connect to the database
const db = new sqlite3.Database(dbPath, sqlite3.OPEN_READONLY, (err) => {
  if (err) {
    console.error("Error connecting to the database:", err);
    return;
  }
  console.log("Connected to the database.");
});

// Query the `magang` table
db.all("SELECT * FROM magang", [], (err, rows) => {
  if (err) {
    console.error("Error querying the `magang` table:", err);
    return;
  }

  if (rows.length === 0) {
    console.log("No data found in the `magang` table.");
  } else {
    console.log("Data in the `magang` table:", rows);
  }
});

// Close the database connection
db.close((err) => {
  if (err) {
    console.error("Error closing the database connection:", err);
  } else {
    console.log("Database connection closed.");
  }
});