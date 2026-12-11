// Runs before every test file. Connects to a separate test database and clears users between tests.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

// Safety guard: never run tests against the real database.
const testUri = process.env.MONGO_URI_TEST;
if (!testUri) {
  throw new Error('MONGO_URI_TEST is not set. Point it at a separate test database.');
}
if (testUri === process.env.MONGO_URI) {
  throw new Error('MONGO_URI_TEST must not be the same as MONGO_URI (the real database).');
}

// signToken() needs a secret; use a fixed one for tests if none is set.
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';

beforeAll(async () => {
  await mongoose.connect(testUri);
});

afterAll(async () => {
  await mongoose.disconnect();
});

// Start every test with no users. Only touches the test database.
beforeEach(async () => {
  await User.deleteMany({});
});
