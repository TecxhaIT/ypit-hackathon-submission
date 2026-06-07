const express = require('express');
const cors = require('cors');
const router = require('./routes');
const authMiddleware = require('./middlewares/auth');
const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
app.use(cors({ origin: true, credentials: true }));
app.use(authMiddleware);
app.use(router);

app.get('/status', (req, res) => {
  res.json({ status: 'online', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: true, message: err.message || 'Internal Server Error' });
});

module.exports = app;
