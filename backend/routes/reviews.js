// Review and rating routes
const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Add review
router.post('/', authenticate, async (req, res) => {
  try {
    const { bikeId, rating, review } = req.body;

    if (!bikeId || !rating || !review) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Check if user completed a booking for this bike
    const booking = await db.getOne(
      'SELECT id FROM bookings WHERE user_id = $1 AND bike_id = $2 AND status = \'completed\'',
      [req.user.userId, bikeId]
    );

    if (!booking) {
      return res.status(400).json({ error: 'You can only review bikes you have rented' });
    }

    const result = await db.query(
      `INSERT INTO reviews (bike_id, user_id, rating, review_text, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       RETURNING *`,
      [bikeId, req.user.userId, rating, review]
    );

    res.status(201).json({
      message: 'Review added successfully',
      review: result.rows[0]
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({ error: 'Failed to add review' });
  }
});

// Get reviews for bike
router.get('/bike/:bikeId', async (req, res) => {
  try {
    const reviews = await db.getAll(
      `SELECT r.*, u.full_name FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.bike_id = $1
       ORDER BY r.created_at DESC`,
      [req.params.bikeId]
    );

    // Calculate average rating
    const avgRating = await db.getOne(
      'SELECT AVG(rating) as average FROM reviews WHERE bike_id = $1',
      [req.params.bikeId]
    );

    res.json({
      reviews,
      averageRating: avgRating.average ? parseFloat(avgRating.average).toFixed(1) : null,
      totalReviews: reviews.length
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

module.exports = router;
