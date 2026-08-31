const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { getFirestore } = require('../config/firebase');

router.use(auth);

// GET /api/applications - list user's history
router.get('/', async (req, res) => {
  try {
    const db = getFirestore();
    const snap = await db.collection('users').doc(req.user.uid).collection('applications').orderBy('createdAt', 'desc').limit(50).get();
    const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json(items);
  } catch (e) {
    console.warn('firestore read skipped (demo)', e.message);
    res.json([]); // demo: empty history
  }
});

// DELETE /api/applications/:id
router.delete('/:id', async (req, res) => {
  try {
    const db = getFirestore();
    await db.collection('users').doc(req.user.uid).collection('applications').doc(req.params.id).delete();
    res.json({ ok: true });
  } catch (e) {
    console.warn('firestore delete skipped (demo)', e.message);
    res.json({ ok: true });
  }
});

module.exports = router;
