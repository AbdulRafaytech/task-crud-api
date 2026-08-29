const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapiSpec = require("./openapi.json");
const { db, toApiTask } = require("./db");

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------------------------------------------------------------
// Stage 1: root and health endpoints (unchanged from Assignment 1)
// ---------------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "2.0",
    storage: "SQLite (tasks.db)",
    endpoints: ["/tasks"],
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ---------------------------------------------------------------------
// Bonus: stats using SQL COUNT() instead of counting in JavaScript
// ---------------------------------------------------------------------
app.get("/stats", (req, res) => {
  const row = db
    .prepare("SELECT COUNT(*) AS total, SUM(done) AS done FROM tasks")
    .get();
  const total = row.total;
  const done = row.done || 0;
  res.json({ total, done, open: total - done });
});

// Bonus: reset back to the 3 example tasks (wipes the table and reseeds)
app.post("/reset", (req, res) => {
  db.exec("DELETE FROM tasks");
  const insert = db.prepare("INSERT INTO tasks (title, done) VALUES (?, ?)");
  insert.run("Buy milk", 0);
  insert.run("Finish CodeAlpha internship task", 0);
  insert.run("Review FlyRank assignment", 1);

  const tasks = db.prepare("SELECT * FROM tasks").all().map(toApiTask);
  res.json({ message: "Tasks reset to the 3 example tasks", tasks });
});

// ---------------------------------------------------------------------
// Stage 1: Read — now backed by SQL queries instead of array.filter/find
// ---------------------------------------------------------------------
app.get("/tasks", (req, res) => {
  let query = "SELECT * FROM tasks WHERE 1=1";
  const params = [];

  // Bonus extra: filter by done -> /tasks?done=true (SQL WHERE clause)
  if (req.query.done !== undefined) {
    query += " AND done = ?";
    params.push(req.query.done === "true" ? 1 : 0);
  }

  // Bonus extra: search by title -> /tasks?search=milk (SQL LIKE operator)
  if (req.query.search) {
    query += " AND title LIKE ?";
    params.push(`%${req.query.search}%`);
  }

  // Bonus extra: sort alphabetically -> /tasks?sort=title
  if (req.query.sort === "title") {
    query += " ORDER BY title ASC";
  } else {
    query += " ORDER BY id ASC";
  }

  const rows = db.prepare(query).all(...params);
  res.json(rows.map(toApiTask));
});

app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const row = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!row) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.json(toApiTask(row));
});

// ---------------------------------------------------------------------
// Stage 2: Create — INSERT into the database instead of array.push
// ---------------------------------------------------------------------
app.post("/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "'title' is required and cannot be empty" });
  }

  const result = db
    .prepare("INSERT INTO tasks (title, done) VALUES (?, 0)")
    .run(title.trim());

  const newTask = db
    .prepare("SELECT * FROM tasks WHERE id = ?")
    .get(result.lastInsertRowid);

  res.status(201).json(toApiTask(newTask));
});

// ---------------------------------------------------------------------
// Stage 3: Update & Delete — SQL UPDATE / DELETE instead of array edits
// ---------------------------------------------------------------------
app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);

  if (!existing) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  const { title, done } = req.body;

  if (title === undefined && done === undefined) {
    return res.status(400).json({ error: "Provide at least 'title' or 'done' to update" });
  }
  if (title !== undefined && (typeof title !== "string" || title.trim() === "")) {
    return res.status(400).json({ error: "'title' must be a non-empty string" });
  }
  if (done !== undefined && typeof done !== "boolean") {
    return res.status(400).json({ error: "'done' must be true or false" });
  }

  const newTitle = title !== undefined ? title.trim() : existing.title;
  const newDone = done !== undefined ? (done ? 1 : 0) : existing.done;

  db.prepare(
    "UPDATE tasks SET title = ?, done = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(newTitle, newDone, id);

  const updated = db.prepare("SELECT * FROM tasks WHERE id = ?").get(id);
  res.json(toApiTask(updated));
});

app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const result = db.prepare("DELETE FROM tasks WHERE id = ?").run(id);

  if (result.changes === 0) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.status(204).send();
});

// ---------------------------------------------------------------------
// Swagger UI — interactive docs at /docs
// ---------------------------------------------------------------------
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.listen(PORT, () => {
  console.log(`Task API (SQLite) running at http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/docs`);
});
