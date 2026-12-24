import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB using the configured URI.
 * Throws if the connection cannot be established so callers can handle startup cleanly.
 */
export async function connectDatabase(uri = env.mongoUri) {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
  return conn;
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
