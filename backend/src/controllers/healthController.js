import mongoose from 'mongoose';
import { asyncHandler } from '../utils/asyncHandler.js';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Reports API server and MongoDB connection health.
 */
export const getHealthStatus = asyncHandler(async (req, res) => {
  const readyState = mongoose.connection.readyState;

  res.status(200).json({
    success: true,
    service: 'FixMate API',
    status: 'ok',
    database: {
      state: DB_STATES[readyState] || 'unknown',
      host: mongoose.connection.host || null,
      name: mongoose.connection.name || null,
    },
    timestamp: new Date().toISOString(),
  });
});
