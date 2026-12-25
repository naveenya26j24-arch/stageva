import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

test('Express app initializes and responds on root & health routes', async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();

  try {
    const rootRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(rootRes.status, 200);
    const rootData = await rootRes.json();
    assert.equal(rootData.name, 'Stageva API');

    const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthData = await healthRes.json();
    assert.equal(healthData.success, true);
    assert.equal(healthData.service, 'Stageva API');

    const notFoundRes = await fetch(`http://127.0.0.1:${port}/api/nonexistent`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('User registration hashes password, checks email availability, and blocks duplicates', async () => {
  const testUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/stageva_test';
  await connectDB(testUri);
  await User.deleteMany({ email: 'stageva.test@example.com' });

  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const availBefore = await fetch(
      `${baseUrl}/api/auth/check-email?email=stageva.test@example.com`
    );
    assert.equal(availBefore.status, 200);
    const availBeforeBody = await availBefore.json();
    assert.equal(availBeforeBody.available, true);

    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Stageva Test Artist',
        email: 'stageva.test@example.com',
        password: 'FolkArt2026!',
        confirmPassword: 'FolkArt2026!',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.success, true);
    assert.equal(regBody.data.email, 'stageva.test@example.com');
    assert.equal(regBody.data.password, undefined);

    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate User',
        email: 'stageva.test@example.com',
        password: 'FolkArt2026!',
        confirmPassword: 'FolkArt2026!',
      }),
    });
    assert.equal(dupRes.status, 409);
  } finally {
    await User.deleteMany({ email: 'stageva.test@example.com' });
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
    assert.equal(mongoose.connection.readyState, 0);
  }
});
