const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { generate } = require('../services/gemini');
const { getFirestore } = require('../config/firebase');

// All AI routes require auth
router.use(auth);

// POST /api/ai/resume-review
router.post('/resume-review', async (req, res) => {
  try {
    const { resume, jobDescription, targetRole } = req.body;
    if (!resume || !jobDescription) return res.status(400).json({ error: 'resume and jobDescription required' });
    const prompt = `Target Role: ${targetRole || 'Not specified'}\n\nRESUME:\n${resume}\n\nJOB DESCRIPTION:\n${jobDescription}\n\nProvide resume review as per instructions.`;
    const output = await generate(prompt, 'resumeReview');
    // Save to Firestore (best-effort, skip in demo)
    try {
      const db = getFirestore();
      await db.collection('users').doc(req.user.uid).collection('applications').add({
        type: 'resume-review',
        targetRole: targetRole || null,
        resume: resume.slice(0, 5000),
        jobDescription: jobDescription.slice(0, 5000),
        output,
        createdAt: new Date().toISOString(),
      });
    } catch (fe) { console.warn('firestore save skipped (demo)', fe.message); }
    res.json({ output });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/ai/cover-letter
router.post('/cover-letter', async (req, res) => {
  try {
    const { resume, jobDescription, targetRole } = req.body;
    if (!resume || !jobDescription) return res.status(400).json({ error: 'resume and jobDescription required' });
    const prompt = `Target Role: ${targetRole}\nRESUME:\n${resume}\nJOB DESCRIPTION:\n${jobDescription}`;
    const output = await generate(prompt, 'coverLetter');
    try {
      const db = getFirestore();
      await db.collection('users').doc(req.user.uid).collection('applications').add({
        type: 'cover-letter',
        targetRole,
        output,
        createdAt: new Date().toISOString(),
      });
    } catch (fe) { console.warn('firestore save skipped (demo)', fe.message); }
    res.json({ output });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/ai/gap-analysis
router.post('/gap-analysis', async (req, res) => {
  try {
    const { resume, jobDescription } = req.body;
    if (!resume || !jobDescription) return res.status(400).json({ error: 'resume and jobDescription required' });
    const prompt = `RESUME:\n${resume}\nJOB DESCRIPTION:\n${jobDescription}`;
    const output = await generate(prompt, 'gapAnalysis');
    try {
      const db = getFirestore();
      await db.collection('users').doc(req.user.uid).collection('applications').add({
        type: 'gap-analysis',
        output,
        createdAt: new Date().toISOString(),
      });
    } catch (fe) { console.warn('firestore save skipped (demo)', fe.message); }
    res.json({ output });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// POST /api/ai/mock-interview
router.post('/mock-interview', async (req, res) => {
  try {
    const { message, history, resume, jobDescription, targetRole } = req.body;
    // history is array of {role:'user'|'model', parts:[{text}]}
    const context = `Target Role: ${targetRole}\nResume: ${resume || 'N/A'}\nJob Description: ${jobDescription || 'N/A'}\n\nUser message: ${message}`;
    const output = await generate(context, 'mockInterview', history || []);
    res.json({ output });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
