# Mujtaba profile card

A responsive personal profile card with a persistent light/dark theme and no build step or dependencies.

## Open it

Double-click `index.html`, or open it in any browser. Everything on the page works this way, including the question box, which answers offline from the profile summary.

## Optional: run it with the AI endpoint

```
npm start
```

Then open `http://127.0.0.1:3000`. The question box now routes through `/api/ask` to Groq and falls back to the offline answers if the request fails.

The server reads a Groq key from `~/Desktop/mujtaba_api_key.txt`, or from the path in `GROQ_KEY_FILE`. The key stays outside the repository and no test needs it.

## Features

- Light/dark toggle that remembers your choice, follows the system theme on a first visit, and applies before first paint so there is no flash of the wrong theme
- Responsive layout from 280px upward, with a single-column fallback on small screens
- Industry match: pick your role to see the most relevant expertise, matched locally
- Copy email, and an inquiry form that prepares a message and copies it to the clipboard with a manual fallback
- Ask a question about the profile, answered by Groq when served, or offline from the local summary

## Tests

```
npm test
```

Unit tests cover the role matcher and the offline answers, integration tests cover API validation and error mapping, smoke tests cover page and asset delivery, and regression tests guard the assignment requirements and accessibility hooks.

## Content

Projects, metrics, employment history and credentials are placeholder content for the layout. The contact address is real: the mailto link, the Copy email button and the inquiry form all use it, and a regression test keeps the three in step.
