require('dotenv').config(); // load .env before anything reads process.env
const connectDB = require('./config/db');
const app = require('./app');

// Start the server: connect to MongoDB first, then listen. The app itself lives in app.js.
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
