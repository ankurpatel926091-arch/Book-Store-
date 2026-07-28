const jwt = require('jsonwebtoken');

/**
 * Generate a JWT token, set it as a cookie, and return the token
 * @param {object} res - Express response object
 * @param {string} userId - User ID to sign
 * @returns {string} Signed JWT token
 */
const generateToken = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });

  // Set JWT as HTTP-Only Cookie
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });

  return token;
};

module.exports = generateToken;
