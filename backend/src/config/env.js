import crypto from 'node:crypto';
import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production' && !process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable must be set in production.');
}

const jwtSecret = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

export const env = {
  nodeEnv,
  port: Number(process.env.PORT) || 5000,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/fixmate',
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  admin: {
    name: process.env.ADMIN_NAME || 'FixMate Admin',
    email: process.env.ADMIN_EMAIL || '',
    phone: process.env.ADMIN_PHONE || '+91 98400 00000',
    password: process.env.ADMIN_PASSWORD || '',
  },
};
