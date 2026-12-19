# Mujtaba profile card

Fast, dependency-free profile page with persistent theme, local expertise matching, clipboard feedback, project and career sections, and optional server-side Groq Q&A.

Run `npm start`, then open `http://127.0.0.1:3000`. The server reads `Desktop/mujtaba_api_key.txt` at runtime. The key is never copied into this repository or required by tests.

The project previews, experience, metrics, credentials, and publication are fictional demo content and are labeled as such. The inquiry form validates the visitor's details and copies a prepared message; it does not deliver or store submissions. Replace the sample email in `index.html` with a working address before publishing. Add real profile, résumé, booking, demo, and source URLs when available. Keep the Groq key outside the repository; the AI context in `server.js` explicitly treats page examples as fictional.

Run all checks with `npm test`.
