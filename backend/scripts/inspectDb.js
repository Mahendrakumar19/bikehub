const db = require('../db');
require('dotenv').config();

(async () => {
  try {
    await db.connect();
    const dbname = await db.getOne('SELECT current_database() as db');
    const schema = await db.getOne('SELECT current_schema() as schema');
    console.log('Current DB:', dbname.db);
    console.log('Current schema:', schema.schema);
    const tables = await db.query("SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') ORDER BY table_schema, table_name");
    console.log('Tables:');
    tables.rows.forEach(r => console.log(r.table_schema + '.' + r.table_name));
    process.exit(0);
  } catch (err) {
    console.error('Inspect error:', err.message || err);
    process.exit(1);
  }
})();
