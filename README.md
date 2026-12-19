# Mujtaba profile card

Fast, dependency-free profile page with persistent theme, local expertise matching, clipboard feedback, project and career sections, and optional server-side Groq Q&A.

Run `npm start`, then open `http://127.0.0.1:3000`. The server reads `Desktop/mujtaba_api_key.txt` at runtime. The key is never copied into this repository or required by tests.

The project and credentials sections contain prompts for details that have not been provided yet. Replace the sample email in `index.html` before publishing, then add verified project history and profile URLs. Keep the Groq key outside the repository; the AI context in `server.js` should only include confirmed facts.

Run all checks with `npm test`.
