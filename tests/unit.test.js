const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { matches, roles, industryFor } = require('../matcher');
const { answerAbout, fallback } = require('../profile-qa');

test('every role maps to the expected shared industry', () => {
  assert.equal(industryFor('AI Engineer'), 'IT');
  assert.equal(industryFor('Full-Stack Engineer'), 'IT');
  assert.equal(industryFor('DevOps Engineer'), 'IT');
  assert.equal(industryFor('Product Designer'), 'Design');
  assert.equal(industryFor('Data Analyst'), 'Analytics');
  assert.equal(industryFor('Healthcare Researcher'), 'Healthcare');
  assert.equal(industryFor('Unknown'), null);
  assert.equal(industryFor(''), null);
});

test('every industry a role maps to has a result to render', () => {
  for (const [role, industry] of Object.entries(roles)) {
    const match = matches[industry];
    assert.ok(match, `${role} has no match entry`);
    assert.ok(match.name.length > 0);
    assert.ok(match.detail.length > 0);
  }
});

test('every select option in the page is a known role', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const block = html.match(/<select id="role"[\s\S]*?<\/select>/)[0];
  const options = [...block.matchAll(/<option(?: value="")?>([^<]*)<\/option>/g)]
    .map(match => match[1])
    .filter(value => value !== 'Select a role');
  assert.equal(options.length, Object.keys(roles).length);
  for (const option of options) assert.ok(industryFor(option), `${option} is unmapped`);
});

test('offline answers cover the suggested questions', () => {
  const specialty = answerAbout('What does Mujtaba specialize in?');
  const tech = answerAbout('What technologies does Mujtaba work with?');
  const location = answerAbout('Where is Mujtaba based?');
  assert.match(specialty, /AI Research & Development Engineer/);
  assert.match(tech, /MERN/);
  assert.match(location, /Pakistan/);
  assert.notEqual(specialty, tech);
});

test('offline answers fall back instead of inventing facts', () => {
  assert.equal(answerAbout('What is his favourite colour?'), fallback);
  assert.equal(answerAbout(''), fallback);
  assert.equal(answerAbout(null), fallback);
});
