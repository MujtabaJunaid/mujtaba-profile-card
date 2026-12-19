const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

async function withServer(t, ask) {
  const server = createServer(ask);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

function post(base, body) {
  return fetch(`${base}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body
  });
}

test('the API rejects an empty question without reaching the model', async t => {
  const base = await withServer(t, async () => {
    throw new Error('should not run');
  });
  const response = await post(base, '{}');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'A question is required.' });
});

test('the API rejects a question over the character limit', async t => {
  const base = await withServer(t, async () => {
    throw new Error('should not run');
  });
  const response = await post(base, JSON.stringify({ question: 'a'.repeat(241) }));
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Keep the question under 240 characters.' });
});

test('the API rejects a malformed body', async t => {
  const base = await withServer(t, async () => {
    throw new Error('should not run');
  });
  const response = await post(base, 'not json');
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid request format.' });
});

test('the API reports a missing key as unconfigured rather than crashing', async t => {
  const base = await withServer(t, async () => {
    const error = new Error('missing');
    error.code = 'ENOENT';
    throw error;
  });
  const response = await post(base, JSON.stringify({ question: 'What does he do?' }));
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { error: 'AI is not configured.' });
});

test('the API reports an upstream failure as a gateway error', async t => {
  const base = await withServer(t, async () => {
    throw new Error('GROQ_429');
  });
  const response = await post(base, JSON.stringify({ question: 'What does he do?' }));
  assert.equal(response.status, 502);
  assert.deepEqual(await response.json(), { error: 'AI service unavailable.' });
});

test('non-GET methods outside the API are refused', async t => {
  const base = await withServer(t, async () => 'unused');
  const response = await fetch(`${base}/index.html`, { method: 'PUT' });
  assert.equal(response.status, 405);
  assert.deepEqual(await response.json(), { error: 'Method not allowed.' });
});
