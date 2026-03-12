// JWT authentication middleware
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');

dotenv.config();

// Verify JWT token
const authenticate = (req, res, next) => {
  try {
    // Get token from Authorization header
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    console.error('Auth error:', error.message);
    res.status(401).json({ error: 'Invalid or expired token' });
  }
};

// Generate JWT token
const generateToken = (userId, email, role) => {
  return jwt.sign(
    { userId, email, role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

// Verify university email
const verifyUniversityEmail = (email) => {
  return email.toLowerCase().endsWith('@uohyd.ac.in');
};

module.exports = {
  authenticate,
  generateToken,
  verifyUniversityEmail
};
