import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { seedAdmin } from '../utils/seedAdmin.js';

const run = async () => {
  try {
    await connectDB();
    const admin = await seedAdmin();
    if (admin) {
      console.log(`Admin ready: ${admin.email} (role: ${admin.role})`);
    }
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exit(1);
  }
};

run();
