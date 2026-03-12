// Buy/Sell module routes
const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// GET all bikes for sale with filters
router.get('/bikes-for-sale', async (req, res) => {
  try {
    const { condition, minPrice, maxPrice, make, location, sort } = req.query;
    let query = `
      SELECT 
        b.id, b.seller_id, b.bike_name, b.bike_make, b.bike_model, 
        b.year_purchased, b.mileage_km, b.condition, b.description, 
        b.features, b.warranty_info, b.price, b.image_urls, 
        b.location, b.status, b.created_at,
        u.full_name as seller_name, u.email as seller_email
      FROM bikes_for_sale b
      JOIN users u ON b.seller_id = u.id
      WHERE b.status = 'available'
    `;
    const params = [];
    let paramCount = 0;

    if (condition) {
      paramCount++;
      query += ` AND b.condition = $${paramCount}`;
      params.push(condition);
    }
    if (minPrice) {
      paramCount++;
      query += ` AND b.price >= $${paramCount}`;
      params.push(parseFloat(minPrice));
    }
    if (maxPrice) {
      paramCount++;
      query += ` AND b.price <= $${paramCount}`;
      params.push(parseFloat(maxPrice));
    }
    if (make) {
      paramCount++;
      query += ` AND LOWER(b.bike_make) LIKE LOWER($${paramCount})`;
      params.push(`%${make}%`);
    }
    if (location) {
      paramCount++;
      query += ` AND LOWER(b.location) LIKE LOWER($${paramCount})`;
      params.push(`%${location}%`);
    }

    // Sorting
    if (sort === 'price_asc') {
      query += ' ORDER BY b.price ASC';
    } else if (sort === 'price_desc') {
      query += ' ORDER BY b.price DESC';
    } else if (sort === 'newest') {
      query += ' ORDER BY b.created_at DESC';
    } else {
      query += ' ORDER BY b.created_at DESC';
    }

    query += ' LIMIT 100';

    const result = await db.query(query, params);
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching bikes for sale:', error);
    res.status(500).json({ error: 'Failed to fetch bikes for sale' });
  }
});

// GET single bike for sale details
router.get('/bikes-for-sale/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `
      SELECT 
        b.id, b.seller_id, b.bike_name, b.bike_make, b.bike_model, 
        b.year_purchased, b.mileage_km, b.condition, b.description, 
        b.features, b.warranty_info, b.price, b.image_urls, 
        b.location, b.status, b.created_at,
        u.full_name as seller_name, u.email as seller_email, u.phone as seller_phone
      FROM bikes_for_sale b
      JOIN users u ON b.seller_id = u.id
      WHERE b.id = $1 AND b.status = 'available'
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('Error fetching bike details:', error);
    res.status(500).json({ error: 'Failed to fetch bike details' });
  }
});

// POST - List a bike for sale
router.post('/bikes-for-sale', authenticate, async (req, res) => {
  try {
    const {
      bikeName,
      bikeMake,
      bikeModel,
      yearPurchased,
      mileageKm,
      condition,
      description,
      features,
      warrantyInfo,
      price,
      imageUrls,
      location
    } = req.body;

    // Validate required fields
    if (!bikeName || !price) {
      return res.status(400).json({ error: 'Bike name and price are required' });
    }

    if (isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      return res.status(400).json({ error: 'Price must be a positive number' });
    }

    const result = await db.query(
      `
      INSERT INTO bikes_for_sale 
      (seller_id, bike_name, bike_make, bike_model, year_purchased, mileage_km, 
       condition, description, features, warranty_info, price, image_urls, location, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, 'available')
      RETURNING id, bike_name, bike_make, price, condition, status, created_at
      `,
      [
        req.user.userId,
        bikeName,
        bikeMake || null,
        bikeModel || null,
        yearPurchased || null,
        mileageKm || 0,
        condition || 'good',
        description || null,
        features || null,
        warrantyInfo || null,
        parseFloat(price),
        imageUrls || null,
        location || null
      ]
    );

    res.status(201).json({
      message: 'Bike listed for sale successfully',
      bike: result.rows[0]
    });
  } catch (error) {
    console.error('Error listing bike for sale:', error);
    res.status(500).json({ error: 'Failed to list bike for sale' });
  }
});

// DELETE - Remove bike listing
router.delete('/bikes-for-sale/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Check if bike exists and user is the seller
    const bike = await db.getOne(
      'SELECT id, seller_id FROM bikes_for_sale WHERE id = $1',
      [id]
    );

    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    if (bike.seller_id !== req.user.userId) {
      return res.status(403).json({ error: 'You can only delete your own listings' });
    }

    await db.query(
      'UPDATE bikes_for_sale SET status = $1 WHERE id = $2',
      ['removed', id]
    );

    res.json({ message: 'Listing removed successfully' });
  } catch (error) {
    console.error('Error deleting bike listing:', error);
    res.status(500).json({ error: 'Failed to delete listing' });
  }
});

// POST - Buy a bike
router.post('/bikes-for-sale/:id/buy', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    // Get bike details
    const bike = await db.getOne(
      'SELECT id, seller_id, bike_name, price, status FROM bikes_for_sale WHERE id = $1',
      [id]
    );

    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    if (bike.status !== 'available') {
      return res.status(400).json({ error: 'Bike is no longer available' });
    }

    if (bike.seller_id === req.user.userId) {
      return res.status(400).json({ error: 'You cannot buy your own bike' });
    }

    // Create purchase record
    const purchaseResult = await db.query(
      `
      INSERT INTO bike_purchases 
      (bike_id, buyer_id, seller_id, purchase_price, payment_status)
      VALUES ($1, $2, $3, $4, 'completed')
      RETURNING id, purchase_date
      `,
      [id, req.user.userId, bike.seller_id, bike.price]
    );

    // Update bike status to sold
    await db.query(
      'UPDATE bikes_for_sale SET status = $1 WHERE id = $2',
      ['sold', id]
    );

    res.status(201).json({
      message: 'Bike purchased successfully!',
      purchase: {
        purchaseId: purchaseResult.rows[0].id,
        bikeName: bike.bike_name,
        price: bike.price,
        purchaseDate: purchaseResult.rows[0].purchase_date
      }
    });
  } catch (error) {
    console.error('Error purchasing bike:', error);
    res.status(500).json({ error: 'Failed to purchase bike' });
  }
});

// GET - My bike listings for sale
router.get('/user-sales/listings', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `
      SELECT 
        id, bike_name, bike_make, bike_model, condition, 
        price, status, mileage_km, created_at, updated_at
      FROM bikes_for_sale
      WHERE seller_id = $1
      ORDER BY created_at DESC
      `,
      [req.user.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user listings:', error);
    res.status(500).json({ error: 'Failed to fetch listings' });
  }
});

// GET - My bike purchases
router.get('/user-sales/purchases', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `
      SELECT 
        p.id, p.bike_id, p.purchase_price, p.purchase_date, p.payment_status,
        b.bike_name, b.bike_make, b.bike_model, b.condition, b.mileage_km,
        u.full_name as seller_name, u.email as seller_email
      FROM bike_purchases p
      JOIN bikes_for_sale b ON p.bike_id = b.id
      JOIN users u ON p.seller_id = u.id
      WHERE p.buyer_id = $1
      ORDER BY p.purchase_date DESC
      `,
      [req.user.userId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching user purchases:', error);
    res.status(500).json({ error: 'Failed to fetch purchases' });
  }
});

module.exports = router;
