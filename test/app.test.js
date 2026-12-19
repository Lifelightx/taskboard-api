const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { createApp } = require('../src/app');

let server;
let base;

before(async () => {
  process.env.API_KEY = 'test-key';
  server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

test('GET /health returns ok', async () => {
  const res = await fetch(`${base}/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok', version: 'dev' });
});

test('POST /tasks creates a task', async () => {
  const res = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Learn GitHub Actions' }),
  });
  assert.strictEqual(res.status, 201);
  const task = await res.json();
  assert.strictEqual(task.title, 'Learn GitHub Actions');
  assert.strictEqual(task.done, false);
});

test('POST /tasks without title returns 400', async () => {
  const res = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.strictEqual(res.status, 400);
});

test('DELETE /tasks/:id needs the api key', async () => {
  const created = await fetch(`${base}/tasks`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ title: 'Delete me' }),
  }).then((r) => r.json());

  const denied = await fetch(`${base}/tasks/${created.id}`, { method: 'DELETE' });
  assert.strictEqual(denied.status, 401);

  const ok = await fetch(`${base}/tasks/${created.id}`, {
    method: 'DELETE',
    headers: { 'x-api-key': 'test-key' },
  });
  assert.strictEqual(ok.status, 200);
});
