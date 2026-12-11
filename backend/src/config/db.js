import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Establishes a MongoDB connection via Mongoose using the configured MONGO_URI.
 * Registers connection lifecycle listeners for visibility during development.
 */
export const connectDB = async () => {
  try {
    mongoose.set('strictQuery', true);

    const conn = await mongoose.connect(env.mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};
