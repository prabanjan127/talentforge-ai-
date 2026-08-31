const { getAuth } = require('../config/firebase');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Authorization token' });
  try {
    const auth = getAuth();
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded; // uid, email, etc
    next();
  } catch (e) {
    console.error('auth verify failed', e.message);
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = authMiddleware;
