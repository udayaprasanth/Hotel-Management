const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

const hotelRoutes = require('./routes/hotelRoutes');
const errorHandler = require('./middleware/errorHandler');
const { verifyConnection, checkHotelsTable, hasEnvFile } = require('./config/db');

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 5001;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: CLIENT_URL.split(',').map((origin) => origin.trim()),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// Serve uploaded hotel images statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await verifyConnection();
    const hotelsTableExists = await checkHotelsTable();
    if (!hotelsTableExists) {
      return res.status(503).json({
        success: false,
        status: 'degraded',
        database: 'connected',
        hotelsTable: false,
        message: 'Connected to PostgreSQL, but "hotels" table is missing. Run "npm run db:init" in server/.',
      });
    }
    return res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected',
      hotelsTable: true,
    });
  } catch (err) {
    const errorCode =
      err.code ||
      (Array.isArray(err.errors) && err.errors[0]?.code) ||
      'CONNECTION_ERROR';
    return res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
      hotelsTable: false,
      envConfigured: hasEnvFile,
      errorCode,
    });
  }
});

// API routes
app.use('/api/hotels', hotelRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Centralized error handler
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Hotel Management API server running on http://localhost:${PORT}`);
    verifyConnection()
      .then(() => {
        console.log('PostgreSQL database connection verified.');
      })
      .catch((err) => {
        console.warn(
          hasEnvFile
            ? `PostgreSQL database not connected yet: ${err.message || err.code}`
            : 'PostgreSQL server/.env not found. Copy server/.env.example to server/.env, configure credentials, and run "npm run db:init".'
        );
      });
  });
}

module.exports = app;
