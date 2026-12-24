import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';
import { seedDatabase } from '../src/seed/seedService.js';

let server;
let baseUrl;
let createdPlanId;
let createdChecklistItemId;

async function request(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const body = await res.json();
  return { status: res.status, body };
}

describe('Stageva API integration tests', () => {
  before(async () => {
    process.env.NODE_ENV = 'test';
    const testUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/stageva_test';
    await connectDatabase(testUri);
    await seedDatabase({ reset: true });

    const app = createApp();
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.dropDatabase();
      await mongoose.disconnect();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('returns healthy status and overview counts', async () => {
    const health = await request('/api/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);
    assert.equal(health.body.database, 'connected');

    const overview = await request('/api/overview');
    assert.equal(overview.status, 200);
    assert.ok(overview.body.data.counts.folkForms >= 9);
    assert.ok(overview.body.data.counts.plans >= 3);
    assert.ok(overview.body.data.counts.guides >= 5);
  });

  it('filters folk forms by region and search query', async () => {
    const all = await request('/api/folk-forms');
    assert.equal(all.status, 200);
    assert.ok(all.body.total >= 9);

    const filtered = await request('/api/folk-forms?region=South%20India&search=Theyyam');
    assert.equal(filtered.status, 200);
    assert.equal(filtered.body.total, 1);
    assert.equal(filtered.body.data[0].slug, 'theyyam');

    const bySlug = await request('/api/folk-forms/bihu');
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.body.data.title, 'Bihu');
  });

  it('creates a performance plan linked to a folk form and updates checklist & rehearsals', async () => {
    const bihuRes = await request('/api/folk-forms/bihu');
    const bihuId = bihuRes.body.data._id;

    const createRes = await request('/api/plans', {
      method: 'POST',
      body: JSON.stringify({
        title: 'University Cultural Fest Bihu',
        folkForm: bihuId,
        performerGroup: 'Stageva Test Ensemble',
        venue: 'Main Auditorium',
        stageType: 'Proscenium',
      }),
    });

    assert.equal(createRes.status, 201);
    assert.equal(createRes.body.data.folkFormTitle, 'Bihu');
    assert.ok(createRes.body.data.checklist.length >= 4);
    assert.equal(createRes.body.data.readinessPercentage, 0);

    createdPlanId = createRes.body.data._id;
    const firstItemId = createRes.body.data.checklist[0]._id;

    const toggleRes = await request(`/api/plans/${createdPlanId}/checklist/${firstItemId}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed: true }),
    });
    assert.equal(toggleRes.status, 200);
    assert.ok(toggleRes.body.data.readinessPercentage > 0);

    const addItemRes = await request(`/api/plans/${createdPlanId}/checklist`, {
      method: 'POST',
      body: JSON.stringify({ label: 'Check wireless mic clips', category: 'Music & Cues' }),
    });
    assert.equal(addItemRes.status, 201);
    createdChecklistItemId = addItemRes.body.data.checklist.at(-1)._id;

    const rehearsalRes = await request(`/api/plans/${createdPlanId}/rehearsals`, {
      method: 'POST',
      body: JSON.stringify({
        sessionDate: '2026-06-10',
        focus: 'Spacing & lighting run',
        durationMinutes: 90,
        notes: 'Bring practice props',
      }),
    });
    assert.equal(rehearsalRes.status, 201);
    assert.equal(rehearsalRes.body.data.rehearsalSessions.length, 1);

    const removeItemRes = await request(
      `/api/plans/${createdPlanId}/checklist/${createdChecklistItemId}`,
      { method: 'DELETE' }
    );
    assert.equal(removeItemRes.status, 200);

    const deleteRes = await request(`/api/plans/${createdPlanId}`, { method: 'DELETE' });
    assert.equal(deleteRes.status, 200);
  });

  it('returns stage guides and handles invalid IDs cleanly', async () => {
    const guides = await request('/api/resources?category=Stagecraft');
    assert.equal(guides.status, 200);
    assert.ok(guides.body.total >= 1);

    const notFound = await request('/api/folk-forms/non-existent-form');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.success, false);
  });
});
