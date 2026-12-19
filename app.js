const $ = selector => document.querySelector(selector);

const root = document.documentElement;
const themeButton = $('#theme');
const themeColors = { light: '#f5f5f2', dark: '#101010' };

function storeTheme(value) {
  try {
    localStorage.setItem('theme', value);
  } catch {
    return;
  }
}

function syncTheme() {
  const dark = root.dataset.theme === 'dark';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  $('#theme-label').textContent = dark ? 'Light' : 'Dark';
  for (const tag of document.querySelectorAll('meta[name="theme-color"]')) {
    tag.content = dark ? themeColors.dark : themeColors.light;
  }
}

themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  storeTheme(root.dataset.theme);
  syncTheme();
});

syncTheme();

const copyButton = $('#copy');
let copyReset = 0;

copyButton.addEventListener('click', async () => {
  const status = $('#copy-status');
  const email = copyButton.dataset.email;
  clearTimeout(copyReset);
  copyButton.disabled = true;
  copyButton.textContent = 'Copying…';
  try {
    await navigator.clipboard.writeText(email);
    status.textContent = `${email} copied.`;
    status.className = 'status';
    copyButton.textContent = 'Copied';
  } catch {
    status.textContent = `Clipboard unavailable. Copy ${email} manually.`;
    status.className = 'status error';
    copyButton.textContent = 'Copy email';
  } finally {
    copyButton.disabled = false;
    copyReset = setTimeout(() => {
      copyButton.textContent = 'Copy email';
      status.textContent = '';
      status.className = 'status';
    }, 3000);
  }
});

$('#contact-recipient').textContent = copyButton.dataset.email;

function buildInquiry(recipient, name, email, message) {
  return `To: ${recipient}\nSubject: Portfolio inquiry from ${name}\n\nFrom: ${name} <${email}>\n\n${message}`;
}

$('#contact-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = $('#contact-status');
  const preview = $('#contact-preview');
  if (!form.reportValidity()) {
    status.textContent = 'Fill in your name, a valid email and a message.';
    status.className = 'status error';
    return;
  }
  const content = buildInquiry(
    copyButton.dataset.email,
    $('#contact-name').value.trim(),
    $('#contact-email').value.trim(),
    $('#contact-message').value.trim()
  );
  try {
    await navigator.clipboard.writeText(content);
    preview.hidden = true;
    status.textContent = 'Inquiry copied. Paste it into your preferred messaging or email app.';
    status.className = 'status';
  } catch {
    preview.value = content;
    preview.hidden = false;
    status.textContent = 'Clipboard unavailable. Copy the prepared inquiry below.';
    status.className = 'status error';
  }
});

const { matches, industryFor } = IndustryMatcher;

$('#match-form').addEventListener('submit', event => {
  event.preventDefault();
  const industry = industryFor($('#role').value);
  const message = $('#match-message');
  const result = $('#match-result');
  if (!industry) {
    message.textContent = 'Select a role to find a match.';
    message.className = 'status error';
    result.hidden = true;
    return;
  }
  const item = matches[industry];
  $('#match-name').textContent = item.name;
  $('#match-detail').textContent = item.detail;
  result.hidden = false;
  message.textContent = 'Relevant profile connection found.';
  message.className = 'status';
});

for (const button of document.querySelectorAll('.suggestion')) {
  button.addEventListener('click', () => {
    const input = $('#question');
    input.value = button.dataset.question;
    input.focus();
  });
}

const { answerAbout } = ProfileQA;

async function requestAnswer(question) {
  if (location.protocol !== 'http:' && location.protocol !== 'https:') {
    return { answer: answerAbout(question), source: 'local' };
  }
  try {
    const response = await fetch('/api/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Request failed.');
    return { answer: data.answer, source: 'ai' };
  } catch {
    return { answer: answerAbout(question), source: 'local' };
  }
}

$('#ask-form').addEventListener('submit', async event => {
  event.preventDefault();
  const input = $('#question');
  const question = input.value.trim();
  const message = $('#ask-message');
  const button = $('#ask-button');
  const answer = $('#answer');
  if (!question) {
    message.textContent = 'Enter a question first.';
    message.className = 'status error';
    input.focus();
    return;
  }
  button.disabled = true;
  button.textContent = 'Thinking…';
  message.className = 'status';
  message.textContent = 'Looking that up…';
  answer.hidden = true;
  const result = await requestAnswer(question);
  $('#answer-text').textContent = result.answer;
  $('#answer-source').textContent = result.source === 'ai' ? 'Response' : 'Offline response';
  answer.hidden = false;
  message.textContent = result.source === 'ai' ? 'Answer ready.' : 'Answered from the local profile summary.';
  button.disabled = false;
  button.textContent = 'Ask';
});
