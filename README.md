# CodeCraftHub

CodeCraftHub is a small course-tracking app with:

- an Express REST API in `app.js`
- a static frontend in `index.html`
- JSON file storage in `courses.json`

The API defaults to `http://localhost:5001`, and the frontend is currently configured to call that API directly.

## Features

- Create, view, update, and delete courses
- Track course status as `Not Started`, `In Progress`, or `Completed`
- Store data locally in `courses.json`
- View course statistics by status
- Use a simple browser-based UI from `index.html`
- Allow frontend requests from Live Server and other local origins

## Project Structure

```text
.
├── app.js
├── courses.json
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## Requirements

- Node.js
- npm
- Python 3 if you want to use `npm run serve`

## Installation

```bash
npm install
```

## Scripts

```bash
npm start
npm run dev
npm run serve
```

- `npm start` starts the Express API on port `5001`
- `npm run dev` also starts the API on port `5001`
- `npm run serve` starts a static file server on port `5001`

## Running The App

### API

Start the backend:

```bash
npm start
```

The API will be available at:

```text
http://localhost:5001
```

### Frontend

The frontend lives in `index.html` and is configured to use:

```text
http://localhost:5001/api/courses
```

Because both the API and the current `serve` script use port `5001`, they cannot be run on that port at the same time. With the repo in its current state, the simplest way to use the UI is:

1. Start the API with `npm start`
2. Open `index.html` in a browser

If you use `npm run serve`, it will also try to bind to `5001`.

### Using Live Server

This project works with the VS Code Live Server extension.

1. Start the API with `npm start`
2. Open `index.html` with Live Server
3. Use the app in the browser

The frontend will still call:

```text
http://localhost:5001/api/courses
```

The Express API now includes CORS headers for local development, so requests from Live Server origins such as `http://127.0.0.1:5500` or `http://localhost:5500` are allowed.

## API Endpoints

All routes are prefixed with `/api/courses`.

### `GET /api/courses`

Returns all courses.

Example:

```bash
curl http://localhost:5001/api/courses
```

### `GET /api/courses/stats`

Returns course counts by status.

Example:

```bash
curl http://localhost:5001/api/courses/stats
```

### `GET /api/courses/:id`

Returns one course by numeric ID.

Example:

```bash
curl http://localhost:5001/api/courses/1
```

### `POST /api/courses`

Creates a new course.

Example:

```bash
curl -X POST http://localhost:5001/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Course Title",
    "description": "Short summary of the course",
    "target_date": "2026-06-01",
    "status": "Not Started"
  }'
```

### `PUT /api/courses`

Updates an existing course.

Example:

```bash
curl -X PUT http://localhost:5001/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "name": "Updated Course Title",
    "description": "Updated summary of the course",
    "target_date": "2026-06-15",
    "status": "Completed"
  }'
```

### `DELETE /api/courses`

Deletes a course by ID.

Example:

```bash
curl -X DELETE http://localhost:5001/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1
  }'
```

## Request Validation

For create and update requests:

- `name` is required
- `description` is required
- `target_date` is required and must be in `YYYY-MM-DD` format
- `status` is required and must be one of:
  - `Not Started`
  - `In Progress`
  - `Completed`

## Data Notes

- `courses.json` is created automatically if it does not exist
- new courses receive an auto-incremented `id`
- new courses also receive a `created_at` timestamp
- the API responds to CORS preflight `OPTIONS` requests for browser-based local development

## Tech Stack

- Node.js
- Express
- HTML, CSS, and vanilla JavaScript
- JSON file storage

## License

ISC
