import User from '../models/User.js';
import { env } from '../config/env.js';

/**
 * Seeds the initial admin account from environment variables if no matching admin exists.
 */
export const seedAdmin = async () => {
  const { name, email, phone, password } = env.admin;

  if (!email || !password) {
    console.warn('Admin seeding skipped: ADMIN_EMAIL or ADMIN_PASSWORD not configured.');
    return null;
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingAdmin = await User.findOne({ email: normalizedEmail });

  if (existingAdmin) {
    return existingAdmin;
  }

  const adminUser = await User.create({
    name,
    email: normalizedEmail,
    phone,
    password,
    role: 'admin',
    isActive: true,
    providerApprovalStatus: 'approved',
  });

  console.log(`Initial admin account seeded: ${adminUser.email}`);
  return adminUser;
};
