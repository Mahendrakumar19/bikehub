// Booking management routes
const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Create booking
router.post('/', authenticate, async (req, res) => {
  try {
    const { bikeId, startTime, endTime } = req.body;

    if (!bikeId || !startTime || !endTime) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Check if bike exists
    const bike = await db.getOne('SELECT * FROM bikes WHERE id = $1', [bikeId]);
    if (!bike) {
      return res.status(404).json({ error: 'Bike not found' });
    }

    // Check bike availability
    if (bike.status !== 'available') {
      return res.status(400).json({ error: 'Bike is not available' });
    }

    // Check for conflicts with existing bookings
    const conflict = await db.getOne(
      `SELECT id FROM bookings 
       WHERE bike_id = $1 AND status != 'cancelled'
       AND (
         (start_time < $2 AND end_time > $3) OR
         (start_time < $3 AND end_time > $2) OR
         (start_time >= $2 AND end_time <= $3)
       )`,
      [bikeId, endTime, startTime]
    );

    if (conflict) {
      return res.status(400).json({ error: 'Bike is already booked for this time period' });
    }

    // Calculate total price
    const startDate = new Date(startTime);
    const endDate = new Date(endTime);
    const hours = (endDate - startDate) / (1000 * 60 * 60);
    const totalPrice = hours * bike.price_per_hour;

    // Create booking
    const result = await db.query(
      `INSERT INTO bookings (user_id, bike_id, start_time, end_time, total_price, status, created_at)
       VALUES ($1, $2, $3, $4, $5, 'confirmed', NOW())
       RETURNING *`,
      [req.user.userId, bikeId, startTime, endTime, totalPrice]
    );

    const booking = result.rows[0];

    // Update bike status to unavailable
    await db.query('UPDATE bikes SET status = $1 WHERE id = $2', ['unavailable', bikeId]);

    // Emit Socket.IO event
    const io = req.app.get('io');
    io.emit('bikeBooked', {
      bikeId: bike.id,
      bookingId: booking.id,
      bikeName: bike.bike_name
    });

    res.status(201).json({
      message: 'Booking created successfully',
      booking
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

// Get user's bookings
router.get('/user/bookings', authenticate, async (req, res) => {
  try {
    const bookings = await db.getAll(
      `SELECT b.*, k.bike_name, k.image_url, u.full_name as owner_name
       FROM bookings b
       JOIN bikes k ON b.bike_id = k.id
       JOIN users u ON k.owner_id = u.id
       WHERE b.user_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.userId]
    );

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get bookings for bike owner
router.get('/owner/bookings', authenticate, async (req, res) => {
  try {
    const bookings = await db.getAll(
      `SELECT b.*, k.bike_name, k.image_url, u.full_name as renter_name, u.phone as renter_phone
       FROM bookings b
       JOIN bikes k ON b.bike_id = k.id
       JOIN users u ON b.user_id = u.id
       WHERE k.owner_id = $1
       ORDER BY b.created_at DESC`,
      [req.user.userId]
    );

    res.json(bookings);
  } catch (error) {
    console.error('Error fetching owner bookings:', error);
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
});

// Get single booking
router.get('/:id', authenticate, async (req, res) => {
  try {
    const booking = await db.getOne(
      `SELECT b.*, k.bike_name, k.image_url, u.full_name as owner_name
       FROM bookings b
       JOIN bikes k ON b.bike_id = k.id
       JOIN users u ON k.owner_id = u.id
       WHERE b.id = $1 AND (b.user_id = $2 OR k.owner_id = $2)`,
      [req.params.id, req.user.userId]
    );

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    res.json(booking);
  } catch (error) {
    console.error('Error fetching booking:', error);
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
});

// Cancel booking
router.put('/:id/cancel', authenticate, async (req, res) => {
  try {
    const booking = await db.getOne(
      'SELECT * FROM bookings WHERE id = $1 AND user_id = $2',
      [req.params.id, req.user.userId]
    );

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    if (booking.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }

    // Update booking status
    const result = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      ['cancelled', req.params.id]
    );

    // Update bike status back to available
    await db.query('UPDATE bikes SET status = $1 WHERE id = $2', ['available', booking.bike_id]);

    res.json({
      message: 'Booking cancelled successfully',
      booking: result.rows[0]
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    res.status(500).json({ error: 'Failed to cancel booking' });
  }
});

// Complete booking
router.put('/:id/complete', authenticate, async (req, res) => {
  try {
    const booking = await db.getOne(
      `SELECT b.*, k.owner_id FROM bookings b JOIN bikes k ON b.bike_id = k.id WHERE b.id = $1`,
      [req.params.id]
    );

    if (!booking) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    // Only owner can complete booking
    if (booking.owner_id !== req.user.userId) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const result = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      ['completed', req.params.id]
    );

    // Mark bike as available again
    await db.query('UPDATE bikes SET status = $1 WHERE id = $2', ['available', booking.bike_id]);

    res.json({
      message: 'Booking completed successfully',
      booking: result.rows[0]
    });
  } catch (error) {
    console.error('Error completing booking:', error);
    res.status(500).json({ error: 'Failed to complete booking' });
  }
});

module.exports = router;
