// server/index.js
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');
const app     = express();

const PORT   = process.env.PORT || 8080;
const CLIENT = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(cors({ origin: [CLIENT, /localhost/] }));
app.use(express.json());

// API routes
app.use('/api/auth', require('./routes/auth'));

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok', storage: 'JSON file' }));

// In production serve the built client
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../client/dist');
  app.use(express.static(dist));
  app.get('*', (_, res) => res.sendFile(path.join(dist, 'index.html')));
}

app.listen(PORT, () =>
  console.log(`\n🚀 QuickSign server running on http://localhost:${PORT}`)
);
