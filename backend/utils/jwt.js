// utils/jwt.js
const jwt = require('jsonwebtoken');

const signAccess  = (payload) =>
  jwt.sign(payload, process.env.JWT_ACCESS_SECRET || 'access_secret_demo', {
    expiresIn: process.env.JWT_ACCESS_EXPIRES || '15m'
  });

const signRefresh = (payload) =>
  jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'refresh_secret_demo', {
    expiresIn: process.env.JWT_REFRESH_EXPIRES || '7d'
  });

module.exports = { signAccess, signRefresh };
