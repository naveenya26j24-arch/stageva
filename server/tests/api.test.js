import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'node:test';
import { createApp } from '../src/app.js';

void request;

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
