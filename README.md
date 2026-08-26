# Task API — CRUD API (FlyRank BE-01)

A simple backend API for managing a to-do list. Built with **Node.js + Express**, using an in-memory array (no database yet — that's next week's assignment). Interactive docs are available via **Swagger UI**.

## What this is

This is a REST API implementing full CRUD (Create, Read, Update, Delete) on a list of tasks. It has no frontend/UI of its own — you interact with it via `curl`, a browser, or the built-in Swagger UI at `/docs`.

## How to install & run

```bash
npm install
npm start
```

The server starts at `http://localhost:3000`. Swagger UI (interactive docs) is at `http://localhost:3000/docs`.

## Endpoint table

| Method | Endpoint | Description | Success | Error |
|---|---|---|---|---|
| GET | `/` | API info | 200 | — |
| GET | `/health` | Health check | 200 | — |
| GET | `/tasks` | List all tasks (supports `?done=true` and `?search=milk`) | 200 | — |
| GET | `/tasks/:id` | Get a single task | 200 | 404 if not found |
| POST | `/tasks` | Create a new task | 201 | 400 if title missing/empty |
| PUT | `/tasks/:id` | Update a task's title and/or done status | 200 | 400 invalid body · 404 not found |
| DELETE | `/tasks/:id` | Delete a task | 204 | 404 if not found |
| GET | `/stats` | (bonus) Task counts: total, done, open | 200 | — |
| POST | `/reset` | (bonus) Restore the 3 example tasks | 200 | — |

## Example curl usage

```bash
# List all tasks
curl -i http://localhost:3000/tasks

# Get one task
curl -i http://localhost:3000/tasks/1

# Create a task
curl -i -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy milk"}'

# Update a task
curl -i -X PUT http://localhost:3000/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{"done":true}'

# Delete a task
curl -i -X DELETE http://localhost:3000/tasks/1
```

### Sample curl -i output (POST /tasks)

```
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"id":4,"title":"Buy milk","done":false}
```

## Swagger UI

Visit `http://localhost:3000/docs` in your browser after starting the server. Every endpoint is listed with a "Try it out" button that sends real requests — no curl needed.

**Take a screenshot of this page (with a task created/updated/deleted via "Try it out") and paste it here before submitting:**

`[ Swagger UI screenshot goes here ]`

## The mortality experiment (optional note)

Since tasks are stored in memory (a JavaScript array), restarting the server with `npm start` wipes all created/edited tasks back to the 3 example tasks. This is expected — there's no database yet. It demonstrates exactly why persistent storage (a real database) matters, which is the focus of next week's assignment.

## Bonus extras included

- **Filtering**: `GET /tasks?done=true` returns only completed tasks
- **Search**: `GET /tasks?search=milk` returns tasks whose title contains "milk"
- **Stats**: `GET /stats` returns `{ "total": ..., "done": ..., "open": ... }`
- **Seed & reset**: `POST /reset` restores the 3 example tasks

## Project structure

```
task-crud-api/
├── server.js         # Main server + all CRUD routes
├── openapi.json       # API spec that powers Swagger UI
├── package.json
└── README.md
```
