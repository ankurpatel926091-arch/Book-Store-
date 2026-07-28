/**
 * Admin Seeder Script
 * Run: node scripts/createAdmin.js
 * Creates an admin user directly in the database
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore';

// ── Admin credentials — change these if needed ────────────────────────────
const ADMIN_NAME     = 'Super Admin';
const ADMIN_EMAIL    = 'admin@bookstore.com';
const ADMIN_PASSWORD = 'Admin@123456';
// ──────────────────────────────────────────────────────────────────────────

async function createAdmin() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ MongoDB Connected:', mongoose.connection.host);

    // Inline schema (avoids circular import issues)
    const userSchema = new mongoose.Schema({
      name:     { type: String, required: true },
      email:    { type: String, required: true, unique: true },
      password: { type: String, required: true },
      role:     { type: String, enum: ['user', 'admin'], default: 'user' },
      profileImage: { type: String, default: '' },
      shippingAddress: {
        street: String, city: String,
        state: String, zip: String, country: String,
      },
    }, { timestamps: true });

    const User = mongoose.models.User || mongoose.model('User', userSchema);

    // Check if admin already exists
    const existing = await User.findOne({ email: ADMIN_EMAIL });
    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`✅ Existing user "${ADMIN_EMAIL}" promoted to admin!`);
      } else {
        console.log(`ℹ️  Admin "${ADMIN_EMAIL}" already exists!`);
      }
      await mongoose.disconnect();
      return;
    }

    // Hash password
    const salt     = await bcrypt.genSalt(10);
    const hashed   = await bcrypt.hash(ADMIN_PASSWORD, salt);

    const admin = await User.create({
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      password: hashed,
      role:     'admin',
    });

    console.log('\n🎉 Admin user created successfully!');
    console.log('─────────────────────────────────────');
    console.log(`  Name     : ${admin.name}`);
    console.log(`  Email    : ${admin.email}`);
    console.log(`  Password : ${ADMIN_PASSWORD}`);
    console.log(`  Role     : ${admin.role}`);
    console.log('─────────────────────────────────────');
    console.log('Now login with these credentials in Postman or the app.\n');

    await mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

createAdmin();
