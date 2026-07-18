# Cooking To-Do List

An AI micro-app that generates a personal cooking to-do list from a user's day: a breakfast/lunch/dinner plan, a grocery list, ingredient substitutions, and a budget feasibility check — all produced by a real, structured LLM call (no mock data).

Built for the [PromptWars](https://vision.hack2skill.com/event/promptwars3) warm-up challenge.

## How it works

1. The user fills in a form: dietary preferences, daily grocery budget + currency, servings, time available, and any ingredients already on hand.
2. The Express server validates the input, builds a prompt, and calls the **OpenRouter** chat completions API with a strict JSON Schema (`response_format: json_schema`), so the model's reply is guaranteed to match the shape the UI expects.
3. The API key lives only in the server's environment — it is never sent to or exposed in the browser.

## Setup

```bash
npm install
cp .env.example .env
```

Edit `.env` and set your key:

```
OPENROUTER_API_KEY=sk-or-...   # get one at https://openrouter.ai/keys
OPENROUTER_MODEL=google/gemini-2.5-flash
PORT=3000
```

## Run

```bash
npm start
```

Then open http://localhost:3000.

## Test

```bash
npm test
```

Runs Node's built-in test runner (`node --test`) over `tests/`. Unit tests cover input validation and prompt construction directly; the route-handler tests inject a fake `requestCompletion` so they don't make real network calls, keeping the suite fast and deterministic. The real OpenRouter call is only exercised when you actually run the app with a valid key.

## Project structure

```
server.js              Express app: static file serving + the /api/plan route
src/validate.js         Input validation for the plan request
src/promptBuilder.js     Builds the chat messages sent to the model
src/schema.js            JSON Schema enforced on the model's structured output
src/openrouter.js        Thin client for OpenRouter's chat completions API
src/planRoute.js         Route handler wiring validation → prompt → API call
public/                  Static frontend (form + results UI)
tests/                   Unit tests (node:test)
```

## Notes on the evaluation criteria

- **No mock data:** every plan shown in the UI comes from a live OpenRouter API call at request time.
- **Security:** API key stays server-side only; request bodies are size-limited and validated; `/api/plan` is rate-limited (10 requests/minute/IP).
- **Accessibility:** semantic HTML, associated `<label>`s, visible focus states, and an `aria-live` region announcing loading/results for screen readers.
