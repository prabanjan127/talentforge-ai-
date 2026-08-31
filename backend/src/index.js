require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { initFirebase } = require('./config/firebase');
initFirebase();

const app = express();
const PORT = process.env.PORT || 8080;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(morgan('tiny'));
app.use(express.json({ limit: '1mb' }));

// Health
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'talentforge-ai' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// Routes
app.use('/api/ai', require('./routes/ai'));
app.use('/api/applications', require('./routes/applications'));

// Serve frontend static if built
const frontendDist = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDist));
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  res.sendFile(path.join(frontendDist, 'index.html'), err => {
    if (err) res.status(404).json({ error: 'Frontend not built. Run npm run build in frontend.' });
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => console.log(`TalentForge AI running on port ${PORT}`));
