// Bike listing routes
const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get all available bikes with filters
router.get('/', async (req, res) => {
  try {
    const { location, maxPrice, minPrice, page = 1, limit = 10 } = req.query;

    let query = `SELECT id, owner_id, bike_name, bike_model, price_per_hour, location, 
                 latitude, longitude, image_url, status, created_at FROM bikes WHERE status = 'available'`;
    let params = [];
    let paramIndex = 1;

    // Add location filter
    if (location) {
      query += ` AND location ILIKE $${paramIndex}`;
      params.push(`%${location}%`);
      paramIndex++;
    }

    // Add price filters
    if (minPrice) {
      query += ` AND price_per_hour >= $${paramIndex}`;
      params.push(parseFloat(minPrice));
      paramIndex++;
    }

    if (maxPrice) {
      query += ` AND price_per_hour <= $${paramIndex}`;
      params.push(parseFloat(maxPrice));
      paramIndex++;
    }

    // Order and pagination
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, (page - 1) * limit);

    const bikes = await db.getAll(query, params);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM bikes WHERE status = \'available\'';
    let countParams = [];

    if (location) {
      countQuery += ` AND location ILIKE $1`;
      countParams.push(`%${location}%`);
    }

    const countResult = await db.getOne(countQuery, countParams);
    const total = parseInt(countResult.count);

    res.json({
      bikes,
      pagination: {
        page: parseInt(page),
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching bikes:', error);
    res.status(500).json({ error: 'Failed to fetch bikes' });
  }
});

// Get single bike details
router.get('/:id', async (req, res) => {
  try {
    const bike = await db.getOne(
      `SELECT b.id, b.owner_id, b.bike_name, b.bike_model, b.price_per_hour, 
              b.location, b.latitude, b.longitude, b.image_url, b.status, 
              b.created_at, u.full_name as owner_name, u.phone as owner_phone 
       FROM bikes b 
       JOIN users u ON b.owner_id = u.id 
       WHERE b.id = $1`,
      [req.params.id]
    );

    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    res.json(bike);
  } catch (error) {
    console.error('Error fetching bike:', error);
    res.status(500).json({ error: 'Failed to fetch bike' });
  }
});

// Add new bike (authenticated, bike_owner only)
router.post('/', authenticate, async (req, res) => {
  try {
    // Check if user is bike_owner
    if (req.user.role !== 'bike_owner') {
      return res.status(403).json({ error: 'Only bike owners can add bikes' });
    }

    const { bikeName, bikeModel, pricePerHour, location, latitude, longitude, imageUrl } = req.body;

    // Validate required fields
    if (!bikeName || !bikeModel || !pricePerHour || !location || !latitude || !longitude) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await db.query(
      `INSERT INTO bikes (owner_id, bike_name, bike_model, price_per_hour, location, 
                          latitude, longitude, image_url, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'available', NOW())
       RETURNING *`,
      [req.user.userId, bikeName, bikeModel, pricePerHour, location, latitude, longitude, imageUrl]
    );

    const bike = result.rows[0];

    // Emit Socket.IO event for new bike listing
    const io = req.app.get('io');
    io.emit('newBikeListed', { bike });

    res.status(201).json({
      message: 'Bike added successfully',
      bike
    });
  } catch (error) {
    console.error('Error adding bike:', error);
    res.status(500).json({ error: 'Failed to add bike' });
  }
});

// Update bike (authenticated, owner only)
router.put('/:id', authenticate, async (req, res) => {
  try {
    // Check if bike exists and user is owner
    const bike = await db.getOne('SELECT owner_id FROM bikes WHERE id = $1', [req.params.id]);
    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    if (bike.owner_id !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to update this bike' });
    }

    const { bikeName, bikeModel, pricePerHour, location, latitude, longitude, imageUrl, status } = req.body;

    const result = await db.query(
      `UPDATE bikes 
       SET bike_name = COALESCE($1, bike_name),
           bike_model = COALESCE($2, bike_model),
           price_per_hour = COALESCE($3, price_per_hour),
           location = COALESCE($4, location),
           latitude = COALESCE($5, latitude),
           longitude = COALESCE($6, longitude),
           image_url = COALESCE($7, image_url),
           status = COALESCE($8, status)
       WHERE id = $9
       RETURNING *`,
      [bikeName, bikeModel, pricePerHour, location, latitude, longitude, imageUrl, status, req.params.id]
    );

    res.json({
      message: 'Bike updated successfully',
      bike: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating bike:', error);
    res.status(500).json({ error: 'Failed to update bike' });
  }
});

// Delete bike (authenticated, owner only)
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const bike = await db.getOne('SELECT owner_id FROM bikes WHERE id = $1', [req.params.id]);
    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    if (bike.owner_id !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized to delete this bike' });
    }

    await db.query('DELETE FROM bikes WHERE id = $1', [req.params.id]);

    res.json({ message: 'Bike deleted successfully' });
  } catch (error) {
    console.error('Error deleting bike:', error);
    res.status(500).json({ error: 'Failed to delete bike' });
  }
});

// Get bikes by owner
router.get('/owner/:ownerId', async (req, res) => {
  try {
    const bikes = await db.getAll(
      'SELECT * FROM bikes WHERE owner_id = $1 ORDER BY created_at DESC',
      [req.params.ownerId]
    );

    res.json(bikes);
  } catch (error) {
    console.error('Error fetching owner bikes:', error);
    res.status(500).json({ error: 'Failed to fetch bikes' });
  }
});

module.exports = router;
