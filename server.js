const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 3000;
const KEY_FILE = process.env.GROQ_KEY_FILE || path.join(os.homedir(), 'Desktop', 'mujtaba_api_key.txt');

const PROFILE = 'Mujtaba is a Senior AI Research and Development Engineer and AI Engineer skilled in AI research, the MERN stack, and DevOps. He is based in Pakistan and works globally. The projects, metrics, employment history, certifications, and publication displayed on the page are placeholder examples, not facts about Mujtaba. If asked about those examples, clearly say they are placeholders. Only state profile facts given in this context; never treat placeholder content as real or invent missing facts.';

const PUBLIC_FILES = new Set(['/index.html', '/styles.css', '/app.js', '/matcher.js', '/profile-qa.js']);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8'
};

function json(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > 2048) throw new Error('LARGE');
  }
  return JSON.parse(raw || '{}');
}

async function groq(question, keyFile = KEY_FILE, fetcher = fetch) {
  const key = (await fs.readFile(keyFile, 'utf8')).trim();
  if (!key) throw new Error('NO_KEY');
  const response = await fetcher('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'llama-3.1-8b-instant',
      temperature: 0.2,
      max_completion_tokens: 180,
      messages: [
        { role: 'system', content: `Answer in under 90 words using only this context: ${PROFILE}` },
        { role: 'user', content: question }
      ]
    })
  });
  if (!response.ok) throw new Error(`GROQ_${response.status}`);
  const data = await response.json();
  return data.choices?.[0]?.message?.content?.trim() || 'No answer was returned.';
}

function resolvePath(req) {
  if (req.url === '/') return '/index.html';
  return new URL(req.url, `http://${req.headers.host}`).pathname;
}

function createServer(ask = groq) {
  return http.createServer(async (req, res) => {
    try {
      if (req.method === 'POST' && req.url === '/api/ask') {
        const { question } = await readBody(req);
        if (typeof question !== 'string' || !question.trim()) {
          return json(res, 400, { error: 'A question is required.' });
        }
        if (question.length > 240) {
          return json(res, 400, { error: 'Keep the question under 240 characters.' });
        }
        return json(res, 200, { answer: await ask(question.trim()) });
      }

      if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed.' });

      const pathname = resolvePath(req);
      if (!PUBLIC_FILES.has(pathname)) return json(res, 404, { error: 'Page not found.' });

      const data = await fs.readFile(path.join(ROOT, pathname));
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(pathname)] || 'application/octet-stream' });
      res.end(data);
    } catch (error) {
      if (error.code === 'ENOENT' && req.method === 'GET') return json(res, 404, { error: 'Page not found.' });
      if (error.message === 'LARGE') return json(res, 413, { error: 'Question too large.' });
      if (error instanceof SyntaxError) return json(res, 400, { error: 'Invalid request format.' });
      if (error.message === 'NO_KEY' || error.code === 'ENOENT') return json(res, 503, { error: 'AI is not configured.' });
      if (error.message.startsWith('GROQ_')) return json(res, 502, { error: 'AI service unavailable.' });
      return json(res, 500, { error: 'Server error.' });
    }
  });
}

if (require.main === module) {
  createServer().listen(PORT, '127.0.0.1', () => console.log(`Profile available at http://127.0.0.1:${PORT}`));
}

module.exports = { createServer, groq, PUBLIC_FILES };
