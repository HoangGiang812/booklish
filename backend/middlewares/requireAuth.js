const jwt = require('jsonwebtoken');

module.exports = function requireAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const m = auth.match(/^Bearer (.+)$/i);
  if (!m) return res.status(401).json({ message: 'Missing token' });

  try {
    const payload = jwt.verify(
      m[1],
      process.env.JWT_ACCESS_SECRET || 'accesssecret' // cùng secret bạn dùng để signAccess
    );
    req.auth = { id: payload.id, role: payload.role };
    next();
  } catch (e) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
