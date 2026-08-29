# Task API — Now with SQLite (FlyRank BE-02)

This is Assignment 1's CRUD API, upgraded to store data in a **SQLite database** instead of an in-memory array. The API itself — every endpoint, request, and response — is unchanged. Only the storage layer changed.

## Why SQLite was chosen

SQLite needs no separate database server or installation — it's a single file (`tasks.db`) that Node.js reads and writes directly via the `better-sqlite3` library. That makes it the simplest way to add real persistence to a small project like this one, without the setup overhead of MongoDB/PostgreSQL.

## Where the database file is stored

`tasks.db` is created automatically in the project's root folder the first time the server runs. It is **not** committed to GitHub (see `.gitignore`) — each clone of this repo will generate its own fresh database on first run.

## How to start the project

```bash
npm install
npm start
```

The server starts at `http://localhost:3000`. On first run, it automatically:
1. Creates `tasks.db` if it doesn't exist
2. Creates the `tasks` table if it doesn't exist
3. Inserts 3 example tasks — **only if the table is empty** (so restarting the server never duplicates them)

Swagger UI (interactive docs): `http://localhost:3000/docs`

## What changed from Assignment 1

| Before (Assignment 1) | Now (Assignment 2) |
|---|---|
| `let tasks = []` (in-memory array) | `tasks.db` (SQLite database) |
| Data lost on every restart | Data survives restarts |
| `.find()`, `.filter()`, `.push()` | `SELECT`, `INSERT`, `UPDATE`, `DELETE` SQL queries |
| Stats counted in JavaScript | Stats computed with SQL `COUNT()` |

The URLs, request bodies, and response formats are all **identical** to Assignment 1 — proving that persistence is an implementation detail behind the API, not a change to the API itself.

## Endpoint table

| Method | Endpoint | Description | Success | Error |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/health` | Health check | 200 | — |
| GET | `/tasks` | List tasks (supports `?done=`, `?search=`, `?sort=title`) | 200 | — |
| GET | `/tasks/:id` | Get a single task | 200 | 404 if not found |
| POST | `/tasks` | Create a new task | 201 | 400 if title missing/empty |
| PUT | `/tasks/:id` | Update a task | 200 | 400 invalid body · 404 not found |
| DELETE | `/tasks/:id` | Delete a task | 204 | 404 if not found |
| GET | `/stats` | Task counts via SQL `COUNT()` | 200 | — |
| POST | `/reset` | Restore the 3 example tasks | 200 | — |

## Example: proving persistence

```bash
# Create a task
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Test persistence"}'

# Stop the server (Ctrl+C), then start it again: npm start

# The task is still there
curl http://localhost:3000/tasks
```

## Stage 4 — manual SQL exploration

Opened `tasks.db` in **DB Browser for SQLite** and ran these queries directly against the database, then confirmed the API immediately reflected the changes:

```sql
-- List every task
SELECT * FROM tasks;

-- Show only completed tasks
SELECT * FROM tasks WHERE done = 1;

-- Count all tasks
SELECT COUNT(*) FROM tasks;
```

**Screenshot of database viewer (DB Browser for SQLite) goes here:**

Screenshot: ![alt text](image.png)

## Bonus extras included

- **Search via SQL**: `GET /tasks?search=milk` uses SQL's `LIKE` operator
- **Filter via SQL**: `GET /tasks?done=true` uses a SQL `WHERE` clause
- **Sort**: `GET /tasks?sort=title` returns tasks ordered alphabetically
- **Stats via SQL**: `GET /stats` uses `COUNT()` instead of counting in JavaScript
- **Timestamps**: every task stores `created_at` and `updated_at`

## Project structure

```
task-crud-api-db/
├── server.js         # Express routes — now querying SQLite instead of an array
├── db.js               # Database connection, table creation, and seeding
├── openapi.json         # API spec that powers Swagger UI
├── package.json
├── .gitignore            # excludes tasks.db and node_modules
└── README.md
```
