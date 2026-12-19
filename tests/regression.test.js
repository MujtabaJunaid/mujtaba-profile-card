const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const app = fs.readFileSync('app.js', 'utf8');

test('no API key is committed to the repository', () => {
  for (const file of ['index.html', 'app.js', 'server.js', 'matcher.js', 'profile-qa.js']) {
    assert.equal(/gsk_[A-Za-z0-9]/.test(fs.readFileSync(file, 'utf8')), false, `${file} contains a key`);
  }
});

test('every contact route points at the same real address', () => {
  const addresses = new Set([...html.matchAll(/(?:mailto:|data-email=")([^"?]+@[^"?]+)/g)].map(match => match[1]));
  assert.equal(addresses.size, 1, `found ${[...addresses].join(', ')}`);
  const [address] = addresses;
  assert.doesNotMatch(address, /example\.(com|org|net)$/, 'the placeholder address is still in place');
  assert.match(html, /data-email="[^"]+"/);
  assert.match(app, /copyButton\.dataset\.email/);
});

test('the brief asks for three technical skills and the page lists three', () => {
  const chips = html.match(/<ul class="chips">[\s\S]*?<\/ul>/)[0];
  assert.equal([...chips.matchAll(/<li>/g)].length, 3);
});

test('accessibility hooks remain in place', () => {
  assert.match(html, /aria-live="polite"/);
  assert.match(html, /maxlength="240"/);
  assert.match(html, /class="skip"/);
  assert.match(html, /aria-pressed="false"/);
  assert.match(css, /@media \(max-width: 340px\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});

test('both theme-color variants are declared so mobile chrome follows the theme', () => {
  assert.match(html, /name="theme-color" content="#f5f5f2" media="\(prefers-color-scheme: light\)"/);
  assert.match(html, /name="theme-color" content="#101010" media="\(prefers-color-scheme: dark\)"/);
});

test('theme persistence survives a blocked localStorage', () => {
  assert.match(html, /try \{\s*stored = localStorage\.getItem\('theme'\)/);
  assert.match(app, /try \{\s*localStorage\.setItem\('theme', value\)/);
});

test('the question feature answers offline when no server is running', () => {
  assert.match(html, /src="profile-qa\.js"/);
  assert.match(app, /ProfileQA/);
  assert.match(app, /location\.protocol !== 'http:'/);
});

test('forms that validate in JavaScript opt out of native blocking', () => {
  for (const id of ['contact-form', 'match-form', 'ask-form']) {
    assert.match(html, new RegExp(`<form id="${id}" novalidate>`), `${id} is missing novalidate`);
  }
});
