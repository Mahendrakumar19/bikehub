// Database configuration and connection
const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

// Create a connection pool
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
});

// Connection handler
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Export database connection functions
module.exports = {
  connect: async () => {
    try {
      const client = await pool.connect();
      console.log('✅ Database connected successfully');
      client.release();
    } catch (error) {
      console.error('❌ Database connection failed:', error.message);
      process.exit(1);
    }
  },

  query: (text, params) => pool.query(text, params),

  // Get a single row
  getOne: (text, params) => pool.query(text, params).then(res => res.rows[0]),

  // Get all rows
  getAll: (text, params) => pool.query(text, params).then(res => res.rows),

  // Execute query
  run: (text, params) => pool.query(text, params),

  // Close connection pool gracefully
  close: () => pool.end()
};
