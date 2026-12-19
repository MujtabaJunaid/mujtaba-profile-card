const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer, PUBLIC_FILES } = require('../server');

async function withServer(t, ask) {
  const server = createServer(ask);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  return `http://127.0.0.1:${server.address().port}`;
}

test('the home page renders and the mocked AI endpoint answers', async t => {
  const base = await withServer(t, async () => 'Mocked profile answer.');

  const home = await fetch(base);
  assert.equal(home.status, 200);
  assert.match(home.headers.get('content-type'), /text\/html/);
  assert.match(await home.text(), /<h1>Mujtaba<\/h1>/);

  const api = await fetch(`${base}/api/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question: 'What does he do?' })
  });
  assert.equal(api.status, 200);
  assert.deepEqual(await api.json(), { answer: 'Mocked profile answer.' });
});

test('every asset the page loads is served', async t => {
  const base = await withServer(t, async () => 'unused');
  for (const file of PUBLIC_FILES) {
    const response = await fetch(`${base}${file}`);
    assert.equal(response.status, 200, `${file} did not load`);
    assert.ok((await response.text()).length > 0, `${file} was empty`);
  }
});

test('unknown paths return a JSON 404 instead of leaking the filesystem', async t => {
  const base = await withServer(t, async () => 'unused');
  for (const target of ['/package.json', '/server.js', '/tests/unit.test.js', '/missing', '/../package.json']) {
    const response = await fetch(`${base}${target}`);
    assert.equal(response.status, 404, `${target} was reachable`);
    assert.deepEqual(await response.json(), { error: 'Page not found.' });
  }
});
