require('dotenv').config(); // load .env before anything reads process.env
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// INTERVIEW: "Why do you need cors?" -> browser blocks cross-origin calls; they may ask you to restrict it to one origin: cors({ origin: 'http://localhost:5173' }).
app.use(cors());          // allow the React dev server to call this API
// INTERVIEW: they may ask you to add rate limiting (express-rate-limit) or helmet() here for security.
app.use(express.json());  // parse JSON bodies into req.body

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', require('./routes/auth'));
app.use('/api/services', require('./routes/services'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/dashboard', require('./routes/dashboard'));

// INTERVIEW: "Add request logging" -> app.use(morgan('dev')) above the routes. "Add a 404 handler" -> a final app.use before this one.
// Central error handler: turns common errors into clean 4xx responses.
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ message: 'Invalid id' });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate value' });
  }
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || 'Server error' });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
