const express = require('express');
const { pool, initializeDb, checkConnectivity } = require('./config/db');

const app = express();

// Load environment variables in non-production environments
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

// Parse JSON request bodies
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[HTTP] ${req.method} ${req.originalUrl} ${res.statusCode} - ${duration}ms`);
  });
  next();
});

/**
 * Endpoint 1: GET /api/v1/health
 * Returns status metadata. Used for load balancers.
 */
app.get('/api/v1/health', async (req, res) => {
  const isDbHealthy = await checkConnectivity();
  const timestamp = new Date().toISOString();

  if (!isDbHealthy) {
    return res.status(503).json({
      status: 'unhealthy',
      timestamp,
      database: 'disconnected'
    });
  }

  return res.status(200).json({
    status: 'healthy',
    timestamp
  });
});

/**
 * Endpoint 2: POST /api/v1/loans
 * Creates a loan record in the database.
 */
app.post('/api/v1/loans', async (req, res, next) => {
  const { amount, user } = req.body;

  // Input Validation
  if (amount === undefined || typeof amount !== 'number' || amount <= 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'The field "amount" must be a positive number.'
    });
  }

  if (user === undefined || typeof user !== 'string' || user.trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'The field "user" must be a non-empty string.'
    });
  }

  try {
    const query = 'INSERT INTO loans (amount, "user") VALUES ($1, $2) RETURNING id, amount, "user", created_at';
    const values = [amount, user.trim()];
    const result = await pool.query(query, values);

    // Format query output: Convert numeric amount string to float
    const createdRecord = {
      ...result.rows[0],
      amount: parseFloat(result.rows[0].amount)
    };

    return res.status(201).json(createdRecord);
  } catch (error) {
    console.error('[API] Error inserting loan record:', error.message);

    // Graceful Handling for database connection failures
    if (error.code === '57P01' || error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'The database is currently unreachable. Please try again later.'
      });
    }

    next(error);
  }
});

/**
 * Endpoint 3: GET /api/v1/loans
 * Retrieves all loan records.
 */
app.get('/api/v1/loans', async (req, res, next) => {
  try {
    const query = 'SELECT id, amount, "user", created_at FROM loans ORDER BY created_at DESC';
    const result = await pool.query(query);

    const records = result.rows.map(row => ({
      ...row,
      amount: parseFloat(row.amount)
    }));

    return res.status(200).json(records);
  } catch (error) {
    console.error('[API] Error fetching loan records:', error.message);

    // Graceful Handling for database connection failures
    if (error.code === '57P01' || error.code === 'ECONNREFUSED' || error.message.includes('connect')) {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'The database is currently unreachable. Please try again later.'
      });
    }

    next(error);
  }
});

// Global Error Handler Middleware
app.use((err, req, res, next) => {
  console.error('[Global Error] Uncaught exception:', err);
  return res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'production' ? 'An unexpected error occurred.' : err.message
  });
});

// Start listening
const PORT = parseInt(process.env.PORT || '3000', 10);

async function startServer() {
  // Graceful db verification (does not block listening even if DB connection fails)
  await initializeDb();

  app.listen(PORT, () => {
    console.log(`[Server] Backend service listening on port ${PORT} (Environment: ${process.env.NODE_ENV || 'development'})`);
  });
}

startServer();
