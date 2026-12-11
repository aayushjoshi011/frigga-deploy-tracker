// Tests for POST /api/auth/register and POST /api/auth/login.
const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/User');

const newUser = { name: 'Ada', email: 'ada@example.com', password: 'secret123' };

describe('POST /api/auth/register', () => {
  it('creates a user and returns a token (201)', async () => {
    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Ada', email: 'ada@example.com' });
    // The response must never include the password or its hash
    expect(res.body.user.passwordHash).toBeUndefined();

    // The stored password is a bcrypt hash, not the plain text
    const saved = await User.findOne({ email: 'ada@example.com' });
    expect(saved).not.toBeNull();
    expect(saved.passwordHash).not.toBe('secret123');
    expect(saved.passwordHash).toMatch(/^\$2[aby]\$/);
  });

  it('rejects a duplicate email (409)', async () => {
    await request(app).post('/api/auth/register').send(newUser);

    const res = await request(app).post('/api/auth/register').send(newUser);

    expect(res.status).toBe(409);
    expect(res.body.message).toBe('Email already registered');
  });

  it.each([
    ['name', { email: 'ada@example.com', password: 'secret123' }],
    ['email', { name: 'Ada', password: 'secret123' }],
    ['password', { name: 'Ada', email: 'ada@example.com' }],
  ])('returns 400 when %s is missing', async (_field, body) => {
    const res = await request(app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Name, email and password are required');
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send(newUser);
  });

  it('returns a token for the right password (200)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: 'ada@example.com' });
  });

  it('rejects a wrong password (401)', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ada@example.com', password: 'not-the-password' });

    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Invalid email or password');
    expect(res.body.token).toBeUndefined();
  });

  it.each([
    ['email', { password: 'secret123' }],
    ['password', { email: 'ada@example.com' }],
  ])('returns 400 when %s is missing', async (_field, body) => {
    const res = await request(app).post('/api/auth/login').send(body);

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Email and password are required');
  });
});
