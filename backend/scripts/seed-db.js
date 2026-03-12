// Seed database with demo data
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

async function seedDatabase() {
  console.log('🌱 Seeding BikeHub database...\n');

  try {
    // Hash passwords
    const userPassword = await bcrypt.hash('Mahendra@19', 10);
    const adminPassword = await bcrypt.hash('Admin@123', 10);
    const ownerPassword = await bcrypt.hash('Owner@123', 10);

    console.log('👤 Creating users...');

    // Your user
    const userResult = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, full_name, role`,
      ['23mcmc12@uohyd.ac.in', userPassword, 'Mahendra Kumar', '9876543210', 'renter']
    );
    if (userResult.rows.length > 0) {
      console.log(`  ✅ Created renter: ${userResult.rows[0].email}`);
    } else {
      console.log(`  ⚠️  User already exists: 23mcmc12@uohyd.ac.in`);
    }

    // Admin user
    const adminResult = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, full_name, role`,
      ['admin@uohyd.ac.in', adminPassword, 'Admin User', '9999999999', 'bike_owner']
    );
    if (adminResult.rows.length > 0) {
      console.log(`  ✅ Created admin: ${adminResult.rows[0].email}`);
    } else {
      console.log(`  ⚠️  Admin already exists: admin@uohyd.ac.in`);
    }

    // Demo bike owner users
    const owner1 = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, full_name, role`,
      ['owner1@uohyd.ac.in', ownerPassword, 'Rajesh Kumar', '9111111111', 'bike_owner']
    );
    if (owner1.rows.length > 0) {
      console.log(`  ✅ Created owner: ${owner1.rows[0].email}`);
    }

    const owner2 = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, phone, role, created_at)
       VALUES ($1, $2, $3, $4, $5, NOW())
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email, full_name, role`,
      ['owner2@uohyd.ac.in', ownerPassword, 'Priya Singh', '9222222222', 'bike_owner']
    );
    if (owner2.rows.length > 0) {
      console.log(`  ✅ Created owner: ${owner2.rows[0].email}`);
    }

    console.log('\n🚲 Creating rental bikes...');

    // Get owner IDs
    const handlersResult = await pool.query(
      `SELECT id FROM users WHERE role = 'bike_owner' LIMIT 2`
    );
    const ownerIds = handlersResult.rows.map(r => r.id);

    if (ownerIds.length > 0) {
      // Add rental bikes
      const bikes = [
        {
          owner_id: ownerIds[0],
          name: 'Mountain Bike Pro',
          model: 'Trek X-Caliber 8',
          price: 100,
          location: 'UoH Campus, Bike Stand A',
          lat: 17.4602,
          lng: 78.4740,
          condition: 'excellent'
        },
        {
          owner_id: ownerIds[0],
          name: 'Road Bike Speed',
          model: 'Specialized Allez',
          price: 80,
          location: 'UoH Hostel, Gate 2',
          lat: 17.4610,
          lng: 78.4750,
          condition: 'good'
        },
        {
          owner_id: ownerIds[1] || ownerIds[0],
          name: 'City Commuter',
          model: 'Decathlon B\'Twin',
          price: 50,
          location: 'UoH Library, Parking',
          lat: 17.4595,
          lng: 78.4735,
          condition: 'good'
        },
        {
          owner_id: ownerIds[1] || ownerIds[0],
          name: 'Electric Mountain Bike',
          model: 'Hero Electric E-Bike',
          price: 200,
          location: 'UoH Sports Complex',
          lat: 17.4620,
          lng: 78.4760,
          condition: 'excellent'
        }
      ];

      for (const bike of bikes) {
        const result = await pool.query(
          `INSERT INTO bikes (owner_id, bike_name, bike_model, price_per_hour, location, latitude, longitude, status, condition, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'available', $8, NOW())
           RETURNING id, bike_name`,
          [bike.owner_id, bike.name, bike.model, bike.price, bike.location, bike.lat, bike.lng, bike.condition]
        );
        console.log(`  ✅ Added rental bike: ${result.rows[0].bike_name}`);
      }
    }

    console.log('\n🛒 Creating bikes for sale...');

    // Add bikes for sale
    if (ownerIds.length > 0) {
      const bikesForSale = [
        {
          seller_id: ownerIds[0],
          name: 'Vintage Roadster',
          make: 'Hero',
          model: 'Roadster 5500',
          year: 2020,
          mileage: 5000,
          condition: 'good',
          price: 15000,
          location: 'UoH Campus'
        },
        {
          seller_id: ownerIds[1] || ownerIds[0],
          name: 'Hybrid Mountain King',
          make: 'Trek',
          model: 'Marlin 7',
          year: 2021,
          mileage: 3000,
          condition: 'excellent',
          price: 35000,
          location: 'UoH Hostel'
        },
        {
          seller_id: ownerIds[0],
          name: 'Folding City Bike',
          make: 'Decathlon',
          model: 'Fold 500',
          year: 2022,
          mileage: 1000,
          condition: 'like_new',
          price: 12000,
          location: 'UoH Gate 1'
        }
      ];

      for (const bike of bikesForSale) {
        const result = await pool.query(
          `INSERT INTO bikes_for_sale 
           (seller_id, bike_name, bike_make, bike_model, year_purchased, mileage_km, condition, price, location, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'available', NOW())
           RETURNING id, bike_name`,
          [bike.seller_id, bike.name, bike.make, bike.model, bike.year, bike.mileage, bike.condition, bike.price, bike.location]
        );
        console.log(`  ✅ Added bike for sale: ${result.rows[0].bike_name}`);
      }
    }

    console.log('\n✅ Database seeding complete!\n');
    console.log('📋 Test Credentials:');
    console.log('  Renter Account:');
    console.log('    Email: 23mcmc12@uohyd.ac.in');
    console.log('    Password: Mahendra@19');
    console.log('\n  Admin/Bike Owner Account:');
    console.log('    Email: admin@uohyd.ac.in');
    console.log('    Password: Admin@123');
    console.log('\n  Demo Owner Accounts:');
    console.log('    Email: owner1@uohyd.ac.in / owner2@uohyd.ac.in');
    console.log('    Password: Owner@123');
    console.log('\n🚀 Ready to test! Visit: https://bikehub-uoh.vercel.app');

  } catch (error) {
    console.error('❌ Seeding failed:', error.message);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

seedDatabase();
