const Database = require("better-sqlite3");

// Opens (or creates, if it doesn't exist) the tasks.db file in this folder.
const db = new Database("tasks.db");

// ---------------------------------------------------------------------
// Stage 0: create the "tasks" table if it doesn't already exist.
// This runs every time the server starts, but CREATE TABLE IF NOT EXISTS
// only actually creates it once.
// ---------------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  )
`);

// Seed the 3 example tasks, but ONLY if the table is currently empty.
// This is what makes them appear once, not every time the server restarts.
const { count } = db.prepare("SELECT COUNT(*) AS count FROM tasks").get();

if (count === 0) {
  const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (?, ?)");
  insert.run("Buy milk", 0);
  insert.run("Finish CodeAlpha internship task", 0);
  insert.run("Review FlyRank assignment", 1);
  console.log("Seeded 3 example tasks into tasks.db");
}

// Helper: SQLite stores booleans as 0/1. Convert to real true/false for JSON.
function toApiTask(row) {
  return { ...row, done: !!row.done };
}

module.exports = { db, toApiTask };
