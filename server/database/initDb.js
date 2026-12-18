const fs = require('fs');
const path = require('path');
const { pool, verifyConnection, checkHotelsTable, hasEnvFile } = require('../config/db');

async function initDatabase() {
  const schemaPath = path.join(__dirname, 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  try {
    await verifyConnection();
    await pool.query(sql);
    const exists = await checkHotelsTable();
    if (!exists) {
      throw new Error('Schema ran, but public.hotels table verification failed.');
    }
    console.log('PostgreSQL connected and "hotels" table verified successfully.');
  } catch (err) {
    const errorCode = err.code || (Array.isArray(err.errors) && err.errors[0]?.code) || '';
    const details =
      err.message ||
      errorCode ||
      (Array.isArray(err.errors) ? err.errors.map((e) => e.message || e.code).join('; ') : '') ||
      'Unknown database error';

    console.error('Failed to initialize database schema:', details);

    if (!hasEnvFile) {
      console.error('-> Missing server/.env. Run: cp server/.env.example server/.env');
    }
    if (errorCode === 'ECONNREFUSED') {
      console.error('-> PostgreSQL is not running or not listening on the configured host/port (default localhost:5432).');
    } else if (errorCode === '3D000') {
      console.error('-> Target database does not exist. Create it with: createdb hotel_management');
    } else if (errorCode === '28P01' || errorCode === '28000') {
      console.error('-> Authentication failed. Verify DB_USER and DB_PASSWORD in server/.env.');
    }

    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
