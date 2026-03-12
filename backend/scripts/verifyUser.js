const db = require('../db');
require('dotenv').config();

(async () => {
  try {
    await db.connect();
    const user = await db.getOne('SELECT id, email, full_name, phone, role FROM users WHERE email=$1', ['23mcmc12@uohyd.ac.in']);
    
    if (user) {
      console.log('✅ User Found:');
      console.log('  ID:', user.id);
      console.log('  Email:', user.email);
      console.log('  Full Name:', user.full_name);
      console.log('  Phone:', user.phone);
      console.log('  Role:', user.role);
    } else {
      console.log('❌ User not found');
    }
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message || err);
    process.exit(1);
  }
})();
