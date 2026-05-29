const { Pool } = require('pg');

// Load environment variables in non-production environments
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const dbConfig = {
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: parseInt(process.env.DB_PORT || '5432', 10),
  connectionTimeoutMillis: 5000, // Wait up to 5s to acquire client
  idleTimeoutMillis: 30000,       // Close idle clients after 30s
  max: 20                         // Maximum pool size
};

const pool = new Pool(dbConfig);

// Pool error handling (e.g., when an idle client encounters a network error)
pool.on('error', (err) => {
  console.error('Unexpected error on idle database client:', err.message);
});

let dbInitialized = false;

/**
 * Initializes the database connection, performs a health check query,
 * and ensures the target `loans` table is created.
 */
async function initializeDb() {
  console.log(`[Database] Connecting to ${dbConfig.host}:${dbConfig.port}...`);
  try {
    // Run simple query to check connection
    const res = await pool.query('SELECT NOW()');
    console.log(`[Database] Connected successfully. Database time: ${res.rows[0].now}`);

    // Create table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS loans (
        id SERIAL PRIMARY KEY,
        amount NUMERIC NOT NULL,
        "user" VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log('[Database] Table "loans" has been verified/created.');
    dbInitialized = true;
    return true;
  } catch (error) {
    console.error('[Database] Connection or initialization failed!');
    console.error('[Database] Error details:', error.message);
    dbInitialized = false;
    return false;
  }
}

/**
 * Executes a fast query to check if the database is currently online.
 */
async function checkConnectivity() {
  try {
    await pool.query('SELECT 1');
    return true;
  } catch (err) {
    return false;
  }
}

module.exports = {
  pool,
  initializeDb,
  checkConnectivity,
  isDbInitialized: () => dbInitialized
};
