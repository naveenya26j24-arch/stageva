import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { User } from '../src/models/User.js';
import { FolkForm } from '../src/models/FolkForm.js';
import { ensureSeedData } from '../src/seed/seedData.js';

test('Express app initializes and responds on root & health routes', async () => {
  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const rootRes = await fetch(`http://127.0.0.1:${port}/`);
    assert.equal(rootRes.status, 200);
    const rootData = await rootRes.json();
    assert.equal(rootData.name, 'Stageva API');

    const healthRes = await fetch(`http://127.0.0.1:${port}/api/health`);
    assert.equal(healthRes.status, 200);
    assert.equal(healthRes.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(healthRes.headers.get('x-frame-options'), 'DENY');
    const healthData = await healthRes.json();
    assert.equal(healthData.success, true);
    assert.equal(healthData.service, 'Stageva API');

    const notFoundRes = await fetch(`http://127.0.0.1:${port}/api/nonexistent`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('Authentication handles registration, JWT login, protected /me, expired token, and logout', async () => {
  const testUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/stageva_test';
  await connectDB(testUri);
  await User.deleteMany({ email: 'stageva.auth@example.com' });

  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Stageva Auth Tester',
        email: 'stageva.auth@example.com',
        password: 'FolkArt2026!',
        confirmPassword: 'FolkArt2026!',
      }),
    });
    assert.equal(regRes.status, 201);

    const wrongLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'stageva.auth@example.com',
        password: 'WrongPassword1',
      }),
    });
    assert.equal(wrongLogin.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'stageva.auth@example.com',
        password: 'FolkArt2026!',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.token);
    assert.equal(loginBody.data.email, 'stageva.auth@example.com');

    const unauthMe = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthMe.status, 401);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${loginBody.token}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.data.email, 'stageva.auth@example.com');

    const expiredToken = jwt.sign(
      { sub: loginBody.data._id, role: 'user' },
      env.jwtSecret,
      { expiresIn: -10 }
    );
    const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${expiredToken}` },
    });
    assert.equal(expiredRes.status, 401);

    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, { method: 'POST' });
    assert.equal(logoutRes.status, 200);

    const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'stageva.auth@example.com' }),
    });
    assert.equal(forgotRes.status, 200);
    const forgotBody = await forgotRes.json();
    assert.ok(forgotBody.resetToken);

    const verifyTokenRes = await fetch(
      `${baseUrl}/api/auth/reset-password/${forgotBody.resetToken}`
    );
    assert.equal(verifyTokenRes.status, 200);

    const resetRes = await fetch(
      `${baseUrl}/api/auth/reset-password/${forgotBody.resetToken}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          password: 'NewFolkPassword99!',
          confirmPassword: 'NewFolkPassword99!',
        }),
      }
    );
    assert.equal(resetRes.status, 200);

    const newLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'stageva.auth@example.com',
        password: 'NewFolkPassword99!',
      }),
    });
    assert.equal(newLoginRes.status, 200);
    const newLoginBody = await newLoginRes.json();

    const profileRes = await fetch(`${baseUrl}/api/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newLoginBody.token}`,
      },
      body: JSON.stringify({
        name: 'Stageva Updated Artist',
        bio: 'Performs Parai Attam and Bihu percussion',
      }),
    });
    assert.equal(profileRes.status, 200);
    const profileBody = await profileRes.json();
    assert.equal(profileBody.data.name, 'Stageva Updated Artist');

    const formData = new FormData();
    formData.append(
      'avatar',
      new Blob([Uint8Array.from([137, 80, 78, 71])], { type: 'image/png' }),
      'avatar.png'
    );
    const avatarRes = await fetch(`${baseUrl}/api/profile/avatar`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
      body: formData,
    });
    assert.equal(avatarRes.status, 200);
    const avatarBody = await avatarRes.json();
    assert.ok(avatarBody.data.avatarUrl);

    // Regular user must be forbidden from admin routes
    const userAdminRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
    assert.equal(userAdminRes.status, 403);

    // Promote user to admin and verify admin routes succeed
    await User.findOneAndUpdate(
      { email: 'stageva.auth@example.com' },
      { role: 'admin' }
    );
    const adminOverviewRes = await fetch(`${baseUrl}/api/admin/overview`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
    assert.equal(adminOverviewRes.status, 200);
    const adminUsersRes = await fetch(`${baseUrl}/api/admin/users`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
    assert.equal(adminUsersRes.status, 200);

    const adminAnalyticsRes = await fetch(`${baseUrl}/api/admin/analytics`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
    assert.equal(adminAnalyticsRes.status, 200);

    const fbSubmitRes = await fetch(`${baseUrl}/api/feedback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Stageva Tester',
        email: 'stageva.auth@example.com',
        category: 'Cultural Suggestion',
        rating: 5,
        message: 'Great Karagattam and Theyyam documentation!',
      }),
    });
    assert.equal(fbSubmitRes.status, 201);
    const fbBody = await fbSubmitRes.json();

    const fbListRes = await fetch(`${baseUrl}/api/feedback`, {
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
    assert.equal(fbListRes.status, 200);

    const fbPatchRes = await fetch(`${baseUrl}/api/feedback/${fbBody.data._id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${newLoginBody.token}`,
      },
      body: JSON.stringify({ status: 'Resolved' }),
    });
    assert.equal(fbPatchRes.status, 200);

    await fetch(`${baseUrl}/api/feedback/${fbBody.data._id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${newLoginBody.token}` },
    });
  } finally {
    await User.deleteMany({ email: 'stageva.auth@example.com' });
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
    assert.equal(mongoose.connection.readyState, 0);
  }
});

test('Folk library seeds all 8 required Indian folk traditions with attributed images', async () => {
  const testUri = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/stageva_test';
  await connectDB(testUri);
  await ensureSeedData();

  const app = createApp();
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/folk-forms?page=1&limit=20`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.ok(body.total >= 8);
    assert.ok(body.totalPages >= 1);

    const suggRes = await fetch(
      `http://127.0.0.1:${port}/api/folk-forms/suggestions?q=Karagattam`
    );
    assert.equal(suggRes.status, 200);
    const suggBody = await suggRes.json();
    assert.ok(suggBody.data.some((s) => s.label === 'Karagattam'));
    const titles = new Set((body.data || []).map((f) => f.title));
    for (const required of [
      'Karagattam',
      'Oyilattam',
      'Therukoothu',
      'Parai Attam',
      'Mayilattam',
      'Kummi',
      'Poikkal Kuthirai Attam',
      'Theyyam',
    ]) {
      assert.ok(titles.has(required), `Expected folk form ${required} in library`);
      const item = body.data.find((f) => f.title === required);
      assert.ok(item.imageUrl, `Expected imageUrl for ${required}`);
      assert.ok(item.imageAttribution, `Expected imageAttribution for ${required}`);
    }

    const quizRes = await fetch(`http://127.0.0.1:${port}/api/quiz`);
    assert.equal(quizRes.status, 200);
    const quizBody = await quizRes.json();
    assert.ok(quizBody.data.length >= 8);
    const firstQ = quizBody.data[0];
    assert.equal(firstQ.correctIndex, undefined);

    const scoreRes = await fetch(`http://127.0.0.1:${port}/api/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        answers: [{ questionId: firstQ._id, selectedIndex: 0 }],
      }),
    });
    assert.equal(scoreRes.status, 200);
    const scoreBody = await scoreRes.json();
    assert.equal(scoreBody.data.total, 1);

    // Performance Planner CRUD associated with authenticated user
    const planCreateRes = await fetch(`${baseUrl}/api/plans`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Temple Courtyard Karagattam',
        description: 'Annual cultural night production',
        performanceType: 'Folk Dance',
        folkFormName: 'Karagattam',
        venue: 'Thanjavur Heritage Hall',
        eventDate: '2026-12-30',
        eventTime: '18:30',
        additionalNotes: 'Bring spare brass pots',
      }),
    });
    assert.equal(planCreateRes.status, 201);
    const createdPlan = await planCreateRes.json();
    assert.equal(createdPlan.data.eventTime, '18:30');

    const planPatchRes = await fetch(`${baseUrl}/api/plans/${createdPlan.data._id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Stage-Ready', venue: 'Main Auditorium' }),
    });
    assert.equal(planPatchRes.status, 200);
    const patchedPlan = await planPatchRes.json();
    assert.equal(patchedPlan.data.status, 'Stage-Ready');

    // Task management (add, edit status/dueDate/assignee, complete, delete)
    const addTaskRes = await fetch(`${baseUrl}/api/plans/${createdPlan.data._id}/checklist`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Inspect brass karagam pots',
        description: 'Polish and test weight balance',
        category: 'Costume & Props',
        dueDate: '2026-12-28',
        assignee: 'Meenakshi',
      }),
    });
    assert.equal(addTaskRes.status, 201);
    const addedTaskBody = await addTaskRes.json();
    const task = addedTaskBody.data.checklist.at(-1);
    assert.equal(task.assignee, 'Meenakshi');

    const editTaskRes = await fetch(
      `${baseUrl}/api/plans/${createdPlan.data._id}/checklist/${task._id}`,
      {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'Completed', assignee: 'Karthik' }),
      }
    );
    assert.equal(editTaskRes.status, 200);
    const editedTaskBody = await editTaskRes.json();
    const updatedTask = editedTaskBody.data.checklist.find((t) => t._id === task._id);
    assert.equal(updatedTask.completed, true);
    assert.equal(updatedTask.assignee, 'Karthik');

    const planDelRes = await fetch(`${baseUrl}/api/plans/${createdPlan.data._id}`, {
      method: 'DELETE',
    });
    assert.equal(planDelRes.status, 200);

    // Calendar Events CRUD & aggregated plan events
    const calCreate = await fetch(`${baseUrl}/api/calendar`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Stage Lighting Walkthrough',
        eventType: 'Rehearsal',
        date: '2026-12-29',
        time: '17:30',
        location: 'Main Hall',
      }),
    });
    assert.equal(calCreate.status, 201);
    const calCreatedBody = await calCreate.json();

    const calList = await fetch(`${baseUrl}/api/calendar`);
    assert.equal(calList.status, 200);
    const calListBody = await calList.json();
    assert.ok(calListBody.data.some((ev) => ev.title === 'Stage Lighting Walkthrough'));

    const calDel = await fetch(`${baseUrl}/api/calendar/${calCreatedBody.data._id}`, {
      method: 'DELETE',
    });
    assert.equal(calDel.status, 200);

    // Milestones & Progress Dashboard
    const msCreate = await fetch(`${baseUrl}/api/milestones`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Finalize Karagattam Ensemble Costumes',
        targetDate: '2026-12-27',
        status: 'In Progress',
        progressPercent: 60,
      }),
    });
    assert.equal(msCreate.status, 201);
    const msCreatedBody = await msCreate.json();

    const progressDash = await fetch(`${baseUrl}/api/milestones/dashboard`);
    assert.equal(progressDash.status, 200);
    const progressBody = await progressDash.json();
    assert.ok(progressBody.data.summary.totalMilestones >= 1);
    assert.ok(Array.isArray(progressBody.data.categoryBreakdown));

    const msDel = await fetch(`${baseUrl}/api/milestones/${msCreatedBody.data._id}`, {
      method: 'DELETE',
    });
    assert.equal(msDel.status, 200);

    const remindersRes = await fetch(`${baseUrl}/api/notifications/reminders`);
    assert.equal(remindersRes.status, 200);
    const remindersBody = await remindersRes.json();
    assert.ok(Array.isArray(remindersBody.data));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDB();
  }
});
