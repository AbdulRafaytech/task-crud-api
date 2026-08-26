const express = require("express");
const swaggerUi = require("swagger-ui-express");
const openapiSpec = require("./openapi.json");

const app = express();
const PORT = 3000;

app.use(express.json());

// ---------------------------------------------------------------------
// Stage 2: "database" — just an in-memory array. Data resets when the
// server restarts (there's no database yet, that's next week's lesson).
// ---------------------------------------------------------------------
let tasks = [
  { id: 1, title: "Buy milk", done: false },
  { id: 2, title: "Finish CodeAlpha internship task", done: false },
  { id: 3, title: "Review FlyRank assignment", done: true },
];
let nextId = 4; // simple auto-increment counter for new task ids

// ---------------------------------------------------------------------
// Stage 1: root and health endpoints
// ---------------------------------------------------------------------
app.get("/", (req, res) => {
  res.json({
    name: "Task API",
    version: "1.0",
    endpoints: ["/tasks"],
  });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

// ---------------------------------------------------------------------
// Bonus extras (optional): stats + reset
// Placed before "/tasks/:id" so "/tasks/stats" isn't swallowed by :id
// ---------------------------------------------------------------------
app.get("/stats", (req, res) => {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  res.json({ total, done, open: total - done });
});

app.post("/reset", (req, res) => {
  tasks = [
    { id: 1, title: "Buy milk", done: false },
    { id: 2, title: "Finish CodeAlpha internship task", done: false },
    { id: 3, title: "Review FlyRank assignment", done: true },
  ];
  nextId = 4;
  res.json({ message: "Tasks reset to the 3 example tasks", tasks });
});

// ---------------------------------------------------------------------
// Stage 2: Read — list all tasks (with optional filtering/search extras)
// ---------------------------------------------------------------------
app.get("/tasks", (req, res) => {
  let result = tasks;

  // Bonus extra: filter by done status -> /tasks?done=true
  if (req.query.done !== undefined) {
    const wantDone = req.query.done === "true";
    result = result.filter((t) => t.done === wantDone);
  }

  // Bonus extra: search by title -> /tasks?search=milk
  if (req.query.search) {
    const term = req.query.search.toLowerCase();
    result = result.filter((t) => t.title.toLowerCase().includes(term));
  }

  res.json(result);
});

// Stage 2: Read — get a single task by id
app.get("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  res.json(task);
});

// ---------------------------------------------------------------------
// Stage 3: Create — POST a new task, with input validation
// ---------------------------------------------------------------------
app.post("/tasks", (req, res) => {
  const { title } = req.body;

  if (!title || typeof title !== "string" || title.trim() === "") {
    return res.status(400).json({ error: "'title' is required and cannot be empty" });
  }

  const newTask = { id: nextId++, title: title.trim(), done: false };
  tasks.push(newTask);

  res.status(201).json(newTask);
});

// ---------------------------------------------------------------------
// Stage 4: Update — PUT replaces title and/or done for a task
// ---------------------------------------------------------------------
app.put("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);

  if (!task) {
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

  if (title !== undefined) task.title = title.trim();
  if (done !== undefined) task.done = done;

  res.json(task);
});

// Stage 4: Delete — remove a task
app.delete("/tasks/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return res.status(404).json({ error: `Task ${id} not found` });
  }

  tasks.splice(index, 1);
  res.status(204).send();
});

// ---------------------------------------------------------------------
// Stage 5: Swagger UI — interactive docs at /docs
// ---------------------------------------------------------------------
app.use("/docs", swaggerUi.serve, swaggerUi.setup(openapiSpec));

app.listen(PORT, () => {
  console.log(`Task API running at http://localhost:${PORT}`);
  console.log(`Swagger UI available at http://localhost:${PORT}/docs`);
});
