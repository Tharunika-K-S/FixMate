import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedAdmin } from './utils/seedAdmin.js';

let server;

const startServer = async () => {
  try {
    await connectDB();
    await seedAdmin();
    server = app.listen(env.port, () => {
      console.log(`FixMate backend running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start FixMate server:', error.message);
    process.exit(1);
  }
};

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err.message);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});

startServer();
