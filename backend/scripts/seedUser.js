const bcrypt = require('bcrypt');
const db = require('../db');
require('dotenv').config();

const EMAIL = '23mcmc12@uohyd.ac.in';
const PASSWORD = 'Mahendra@19';
const FULL_NAME = 'mahendra kumar';
const PHONE = '7905069943';
const ROLE = 'renter';

(async () => {
  try {
    await db.connect();

    const existing = await db.getOne('SELECT id FROM users WHERE email = $1', [EMAIL]);
    if (existing) {
      console.log('User already exists with id:', existing.id);
      process.exit(0);
    }

    const hashed = await bcrypt.hash(PASSWORD, 10);

    const result = await db.query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW()) RETURNING id`,
      [EMAIL, hashed, FULL_NAME, PHONE, ROLE]
    );

    console.log('Inserted user id:', result.rows[0].id);
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err.message || err);
    process.exit(1);
  }
})();
