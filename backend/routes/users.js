// User profile and stats routes
const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await db.getOne(
      'SELECT id, email, full_name, phone, role, created_at FROM users WHERE id = $1',
      [req.user.userId]
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Get user earnings (for bike owners)
router.get('/earnings', authenticate, async (req, res) => {
  try {
    // Check if user is bike owner
    const user = await db.getOne('SELECT role FROM users WHERE id = $1', [req.user.userId]);
    if (user.role !== 'bike_owner') {
      return res.status(403).json({ error: 'Only bike owners can view earnings' });
    }

    // Get completed bookings
    const earnings = await db.getOne(
      `SELECT 
        SUM(b.total_price) as total_earnings,
        COUNT(b.id) as total_bookings
       FROM bookings b
       JOIN bikes k ON b.bike_id = k.id
       WHERE k.owner_id = $1 AND b.status = 'completed'`,
      [req.user.userId]
    );

    res.json({
      totalEarnings: earnings.total_earnings || 0,
      totalBookings: earnings.total_bookings || 0
    });
  } catch (error) {
    console.error('Error fetching earnings:', error);
    res.status(500).json({ error: 'Failed to fetch earnings' });
  }
});

// Get user dashboard stats
router.get('/dashboard', authenticate, async (req, res) => {
  try {
    const user = await db.getOne('SELECT role FROM users WHERE id = $1', [req.user.userId]);

    let stats = {};

    // Get total bookings for renter
    if (user.role === 'renter' || true) {
      const userBookings = await db.getOne(
        'SELECT COUNT(*) FROM bookings WHERE user_id = $1 AND status = \'confirmed\'',
        [req.user.userId]
      );
      stats.activeBookings = parseInt(userBookings.count) || 0;
    }

    // Get total bikes for bike owner
    if (user.role === 'bike_owner') {
      const ownerBikes = await db.getOne(
        'SELECT COUNT(*) FROM bikes WHERE owner_id = $1',
        [req.user.userId]
      );
      stats.totalBikes = parseInt(ownerBikes.count) || 0;

      const earnings = await db.getOne(
        `SELECT SUM(total_price) as total_earnings FROM bookings b
         JOIN bikes k ON b.bike_id = k.id
         WHERE k.owner_id = $1 AND b.status = 'completed'`,
        [req.user.userId]
      );
      stats.totalEarnings = earnings.total_earnings || 0;
    }

    res.json(stats);
  } catch (error) {
    console.error('Error fetching dashboard:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

// Update user profile (name only for now)
router.put('/profile', authenticate, async (req, res) => {
  try {
    const { fullName } = req.body;

    if (!fullName || fullName.trim().length === 0) {
      return res.status(400).json({ error: 'Full name is required' });
    }

    const result = await db.query(
      'UPDATE users SET full_name = $1, updated_at = NOW() WHERE id = $2 RETURNING id, email, full_name, phone, role',
      [fullName.trim(), req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      user: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
