# Code Craft Hub - Course Management API

A simple Express REST API for managing courses stored in a JSON file.

## Description

This project provides a RESTful API built with Node.js and Express that allows you to create, read, update, and delete (CRUD) courses. Course data is persisted in a JSON file (`courses.json`) for easy storage and retrieval.

## Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

## Usage

### Starting the Server

Run the following command to start the API server:

```bash
npm start
```

The server will be available at `http://localhost:5000` by default.

If port `5000` is already in use, start the app on a different port:

```bash
PORT=5001 npm start
```

## API Endpoints

All routes are prefixed with `/api/courses`.

### GET /api/courses
Retrieve all courses

**Response:**
```json
[
  {
    "id": 1,
    "name": "Node.js Fundamentals",
    "description": "Complete the introductory Node.js course",
    "target_date": "2026-05-15",
    "status": "In Progress"
  }
]
```

**Example curl:**
```bash
curl http://localhost:5000/api/courses
```

### GET /api/courses/stats
Retrieve aggregate statistics for all courses

**Response:**
```json
{
  "total_courses": 3,
  "by_status": {
    "Not Started": 1,
    "In Progress": 1,
    "Completed": 1
  }
}
```

**Example curl:**
```bash
curl http://localhost:5000/api/courses/stats
```

### POST /api/courses
Create a new course

**Request Body:**
```json
{
  "name": "New Course Title",
  "description": "Short summary of the course",
  "target_date": "2026-06-01",
  "status": "Not Started"
}
```

**Example curl:**
```bash
curl -X POST http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Course Title",
    "description": "Short summary of the course",
    "target_date": "2026-06-01",
    "status": "Not Started"
  }'
```

### GET /api/courses/:id
Retrieve a specific course by ID

**Example curl:**
```bash
curl http://localhost:5000/api/courses/1
```

### PUT /api/courses
Update a course by ID

**Request Body:**
```json
{
  "id": 1,
  "name": "Updated Course Title",
  "description": "Updated summary of the course",
  "target_date": "2026-06-15",
  "status": "Completed"
}
```

**Example curl:**
```bash
curl -X PUT http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1,
    "name": "Updated Course Title",
    "description": "Updated summary of the course",
    "target_date": "2026-06-15",
    "status": "Completed"
  }'
```

### DELETE /api/courses
Delete a course by ID

**Request Body:**
```json
{
  "id": 1
}
```

**Example curl:**
```bash
curl -X DELETE http://localhost:5000/api/courses \
  -H "Content-Type: application/json" \
  -d '{
    "id": 1
  }'
```

## Valid Course Statuses

- `Not Started`
- `In Progress`
- `Completed`

## Project Structure

```
.
├── app.js           # Main Express application
├── courses.json     # Course data storage (auto-created)
├── package.json     # Project dependencies and configuration
└── README.md        # This file
```

## Technologies

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **JSON** - Data storage format

## License

ISC
