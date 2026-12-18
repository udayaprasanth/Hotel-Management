const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const envPath = path.join(__dirname, '..', '.env');
const hasEnvFile = fs.existsSync(envPath);
dotenv.config({ path: envPath });

const poolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    }
  : {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'hotel_management',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool({
  ...poolConfig,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

/**
 * Execute a parameterized SQL query against the connection pool.
 * @param {string} text - Parameterized SQL statement
 * @param {Array} params - Bound parameter values
 */
const query = (text, params = []) => pool.query(text, params);

/**
 * Verify database connectivity and hotels table existence without exposing credentials.
 */
const verifyConnection = async () => {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
  } finally {
    client.release();
  }
};

const checkHotelsTable = async () => {
  const result = await pool.query("SELECT to_regclass('public.hotels') IS NOT NULL AS exists");
  return Boolean(result.rows[0]?.exists);
};

module.exports = {
  pool,
  query,
  verifyConnection,
  checkHotelsTable,
  hasEnvFile,
};
