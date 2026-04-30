// app.js
// A simple Express REST API for managing "courses" stored in a JSON file (courses.json)

const express = require('express');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = Number(process.env.PORT) || 5001;

// Path to the JSON file used as storage
const DATA_FILE = path.resolve(__dirname, 'courses.json');

// Valid statuses
const VALID_STATUSES = ['Not Started', 'In Progress', 'Completed'];

// Middleware to parse JSON bodies
app.use((req, res, next) => {
  // Allow the frontend to call the API from Live Server or other local origins.
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }

  next();
});

app.use(express.json());

// --- Helper functions ---

// Ensure the data file exists; if not, create it with an empty array []
async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    // If the file doesn't exist, create it (with an empty array)
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

// Read all courses from the JSON file
async function readCourses() {
  try {
    const data = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    // If the file was deleted between operations, recreate it
    if (err.code === 'ENOENT') {
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
      return [];
    }
    throw err; // rethrow for outer error handling
  }
}

// Write the entire courses array back to the JSON file
async function writeCourses(courses) {
  await fs.writeFile(DATA_FILE, JSON.stringify(courses, null, 2), 'utf8');
}

// Get next ID (max existing id + 1)
async function getNextId() {
  const courses = await readCourses();
  const maxId = courses.reduce((max, c) => (c.id > max ? c.id : max), 0);
  return maxId + 1;
}

// Validate target_date format YYYY-MM-DD and that it's a real date
function isValidDateYYYYMMDD(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return false;
  const y = parseInt(m[1], 10);
  const mon = parseInt(m[2], 10);
  const d = parseInt(m[3], 10);
  // Create a date object (UTC midnight to avoid timezone issues)
  const dt = new Date(`${y}-${String(mon).padStart(2, '0')}-${String(d).padStart(2, '0')}T00:00:00`);
  // Validate that the date components match (e.g., 2024-02-30 would roll to 2024-03-01)
  if (dt.getFullYear() !== y || (dt.getMonth() + 1) !== mon || dt.getDate() !== d) {
    return false;
  }
  return true;
}

// Simple error response helper
function errorResponse(res, statusCode, message) {
  return res.status(statusCode).json({ error: message });
}

// --- Routes ---

// Create a new course
// POST /api/courses
// Expected body: { name, description, target_date, status }
app.post('/api/courses', async (req, res) => {
  try {
    const { name, description, target_date, status } = req.body;

    const errors = [];
    if (!name) errors.push('name is required');
    if (!description) errors.push('description is required');
    if (!target_date) errors.push('target_date is required');
    else if (!isValidDateYYYYMMDD(target_date)) errors.push('target_date must be in YYYY-MM-DD format and be a valid date');
    if (!status) errors.push('status is required');
    else if (!VALID_STATUSES.includes(status)) errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);

    if (errors.length) return res.status(400).json({ errors });

    const id = await getNextId();
    const created_at = new Date().toISOString();

    const course = {
      id,
      name,
      description,
      target_date,
      status,
      created_at
    };

    const courses = await readCourses();
    courses.push(course);
    await writeCourses(courses);

    return res.status(201).json(course);
  } catch (err) {
    console.error('Error creating course:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get all courses
// GET /api/courses
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await readCourses();
    return res.json(courses);
  } catch (err) {
    console.error('Error reading courses:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get course statistics
// GET /api/courses/stats
app.get('/api/courses/stats', async (req, res) => {
  try {
    const courses = await readCourses();
    const by_status = {
      'Not Started': 0,
      'In Progress': 0,
      'Completed': 0
    };

    for (const course of courses) {
      if (by_status[course.status] !== undefined) {
        by_status[course.status] += 1;
      }
    }

    return res.json({
      total_courses: courses.length,
      by_status
    });
  } catch (err) {
    console.error('Error getting course stats:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Get a specific course by id
// GET /api/courses/:id
app.get('/api/courses/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (Number.isNaN(id)) return errorResponse(res, 400, 'Invalid id');

    const courses = await readCourses();
    const course = courses.find(c => c.id === id);
    if (!course) return errorResponse(res, 404, 'Course not found');

    return res.json(course);
  } catch (err) {
    console.error('Error getting course:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Update a course
// PUT /api/courses/:id
// Expected body: { name, description, target_date, status }
app.put('/api/courses/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, target_date, status } = req.body;

    const errors = [];
    if (Number.isNaN(id)) errors.push('valid id is required');
    if (!name) errors.push('name is required');
    if (!description) errors.push('description is required');
    if (!target_date) errors.push('target_date is required');
    else if (!isValidDateYYYYMMDD(target_date)) errors.push('target_date must be in YYYY-MM-DD format and be a valid date');
    if (!status) errors.push('status is required');
    else if (!VALID_STATUSES.includes(status)) errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);

    if (errors.length) return res.status(400).json({ errors });

    const courses = await readCourses();
    const idx = courses.findIndex(c => c.id === id);
    if (idx === -1) return errorResponse(res, 404, 'Course not found');

    // Preserve created_at; update other fields
    const created_at = courses[idx].created_at;
    courses[idx] = { id, name, description, target_date, status, created_at };

    await writeCourses(courses);
    return res.json(courses[idx]);
  } catch (err) {
    console.error('Error updating course:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// Delete a course
// DELETE /api/courses/:id
app.delete('/api/courses/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return errorResponse(res, 400, 'Invalid id');

    const courses = await readCourses();
    const index = courses.findIndex(c => c.id === id);
    if (index === -1) return errorResponse(res, 404, 'Course not found');

    courses.splice(index, 1);
    await writeCourses(courses);
    // 204 No Content
    return res.status(204).send();
  } catch (err) {
    console.error('Error deleting course:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Start the server (ensure data file exists first) ---

(async () => {
  try {
    await ensureDataFile();
    const server = app.listen(PORT, () => {
      console.log(`CodeCraftHub API listening on port ${PORT}`);
    });
    server.on('error', (err) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} is already in use. Start the app with a different port, for example: PORT=5001 npm start`);
        process.exit(1);
      }

      console.error('Server failed to start:', err);
      process.exit(1);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();
