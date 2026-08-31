const { getAuth } = require('../config/firebase');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Missing Authorization token' });

  // Demo mode bypass: allow demo-token when Firebase not configured
  const isDemoToken = token === 'demo-token';
  const demoMode = process.env.DEMO_MODE === 'true' || !process.env.FIREBASE_SERVICE_ACCOUNT && !process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (isDemoToken && demoMode) {
    req.user = { uid: 'demo-user-123', email: 'demo@talentforge.ai' };
    return next();
  }

  try {
    const auth = getAuth();
    const decoded = await auth.verifyIdToken(token);
    req.user = decoded; // uid, email, etc
    next();
  } catch (e) {
    console.error('auth verify failed', e.message);
    // In demo mode, still allow demo-token fallback
    if (isDemoToken) {
      req.user = { uid: 'demo-user-123', email: 'demo@talentforge.ai' };
      return next();
    }
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

module.exports = authMiddleware;
