// Script to initialize Render database with schema
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function initializeDatabase() {
  console.log('🔧 Initializing BikeHub database on Render...');
  console.log('📍 Database:', process.env.DATABASE_URL.split('@')[1]);

  try {
    // Read schema file
    const schemaPath = path.join(__dirname, '../../database/schema.sql');
    console.log('📂 Reading schema from:', schemaPath);
    const schema = fs.readFileSync(schemaPath, 'utf8');

    // Split into individual SQL statements
    const allStatements = schema
      .split(';')
      .map(stmt => {
        // Remove comments and trim
        return stmt
          .split('\n')
          .filter(line => !line.trim().startsWith('--'))
          .join('\n')
          .trim();
      })
      .filter(stmt => stmt.length > 0);

    // Separate CREATE TABLE and CREATE INDEX statements
    const createTableStatements = allStatements.filter(stmt => stmt.toUpperCase().startsWith('CREATE TABLE'));
    const createIndexStatements = allStatements.filter(stmt => stmt.toUpperCase().startsWith('CREATE INDEX'));

    const statements = [...createTableStatements, ...createIndexStatements];

    console.log(`\n📋 Found ${createTableStatements.length} CREATE TABLE and ${createIndexStatements.length} CREATE INDEX statements`);

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      try {
        console.log(`\n[${i + 1}/${statements.length}] Executing...`);
        const preview = statements[i].substring(0, 70).replace(/\n/g, ' ');
        console.log(preview + (statements[i].length > 70 ? '...' : ''));
        await pool.query(statements[i]);
        console.log(`✅ Success`);
      } catch (err) {
        // Skip if already exists
        if (err.message.includes('already exists')) {
          console.log(`⚠️  Already exists (skipping)`);
        } else {
          console.error(`❌ Error:`, err.message);
          throw err;
        }
      }
    }

    console.log('\n✅ Database initialized successfully!');
    console.log('\n📊 Running verification queries...\n');

    // Verify tables exist
    const tablesResult = await pool.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `);

    console.log('📋 tables created:');
    tablesResult.rows.forEach(row => {
      console.log(`  ✓ ${row.table_name}`);
    });

    console.log('\n🎉 Database setup complete! You can now register and login.');
    
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

initializeDatabase();
