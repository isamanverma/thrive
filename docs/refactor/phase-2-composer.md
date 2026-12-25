# Phase 2 — Conversational Composer + LLM Parse

**Goal:** Build the chat-driven meal composer (voice/text → structured draft → live preview card → refine → commit) and the structured-output LLM endpoint.

**Status:** ✅ Completed 2026-12-24 (reworked to official `openai` SDK; mocked tests pass, live endpoint check returns 429 for free-tier models from external clients).

**Depends on:** Phase 1 (for `/api/meals` + `MealEntry` schema/generated client).

**Owns:**
- `package.json`, `package-lock.json` (`openai` dependency)
- `.env.local.example` (replaces `SPOONACULAR_API_KEY` with OpenCode vars)
- `src/lib/llm.ts` (new)
- `src/lib/parseRateLimit.ts` (new)
- `src/app/api/meals/parse/route.ts` (new)
- `src/components/meals/**` (new directory: `types.ts`, `useMealComposer.ts`, `useSpeechToText.ts`, `MacroBreakdown.tsx`, `ComposerPreviewCard.tsx`, `MealComposerModal.tsx`, `index.ts`)
- `src/app/dashboard/log/page.tsx` (new standalone test route)
- `tests/parseRoute.test.ts`, `tests/llm.test.ts` (new)

**Does not touch:** `src/app/api/meals/route.ts`, `src/app/api/meals/[id]/route.ts`, `prisma/schema.prisma`, any existing page/component, `tests/jest.setup.ts`.

## LLM provider (locked)

- **API:** OpenCode inference API, OpenAI-compatible chat completions.
- **SDK:** official `openai` npm package (`^7.82.1`) — installed with `npm install openai --legacy-peer-deps` (repo has an existing `@clerk/nextjs` peer conflict with Next 16).
- **Client config** (`createOpenCodeClient` in `src/lib/llm.ts`):
  - `new OpenAI({ apiKey: OPENCODE_API_KEY, baseURL: OPENCODE_BASE_URL || OPENAI_BASE_URL || "https://opencode.ai/inference/go/openai/v1", timeout: 20000, maxRetries: 0, defaultHeaders: { "x-opencode-session": "ses_<uuid>", "User-Agent": "my-coding-agent/1.0" } })`
- **Call:** `client.chat.completions.create({ model, messages, temperature: 0.2, max_tokens: 2000, response_format: { type: "json_object" }, reasoning_effort: "none" })`. `reasoning_effort: "none"` is important for reasoning models like `hy4-flash`: otherwise reasoning tokens consume the whole `max_tokens` budget and `content` comes back `null` (`finish_reason: "length"`).
- **Model:** `OPENCODE_MODEL` (or `OPENAI_MODEL`) — currently `iceman-contributor-free`; default constant `DEFAULT_OPENCODE_MODEL = "iceman-contributor-free"`.
- **Auth/env:** `OPENCODE_API_KEY` required; base URL from `OPENCODE_BASE_URL` or `OPENAI_BASE_URL`, default `https://opencode.ai/inference/go/openai/v1`. Current `.env` uses `OPENAI_BASE_URL=https://opencode.ai/inference/go/openai/v1` (OpenCode Go, matching the friend's working curl setup).
- **Response strategy:** JSON object mode + our own shape validation/normalization + one repair retry on invalid JSON.
- **Error mapping:** provider 429 → `LlmError(429)` with provider message (route returns 429); 401/403 → 502 auth failed; other HTTP/provider errors → 502; SDK timeout (`APIConnectionTimeoutError` / `AbortError`) → 504; missing key → 500.

### Live check note (updated 2026-12-25)

- Friend's working setup (verified request shape): `POST https://opencode.ai/inference/go/openai/v1/chat/completions` + `Authorization: Bearer <key>` + `User-Agent: my-coding-agent/1.0` + `x-opencode-session: ses_<uuid>` + model `iceman-contributor-free`. Code/env now match this exactly.
- With our `.env` key, `iceman-contributor-free` returns `400`: *`Every provider serving this model trains on request data. Turn on "Allow paid endpoints that train on request data" at https://opencode.ai/console/.../settings/privacy#training to use it.`* → enable that setting in the OpenCode console for the key's workspace, then live calls work.
- Meanwhile `hy4-flash` on the same base URL `.../go/openai/v1` works live (200 + valid JSON) and remains a drop-in `.env` fallback (`OPENCODE_MODEL=hy4-flash`).
- `hy4-flash` reasoning note: without `reasoning_effort: "none"`, reasoning tokens can consume `max_tokens` (`content: null`, `finish_reason: length`); with it, responses return JSON quickly.
- ⚠️ A friend's API key was pasted in chat — treat it as compromised and ask them to rotate it in OpenCode console. Never commit `.env`.
- Earlier verified live through `parseMealMessage("2 eggs, toast, and a little butter")` and `"2 egg and 4 bread sandwitch. used 2 spoons of roasted garlic mayo and 2 small sachet of ketchup"` (~4–9s): the sandwich call returned title, 4 ingredients, macros `684/27/66/34`, and **4 specific questions** (mayo spoon size, bread type, how eggs were cooked, extras like cheese) each with calorie-delta options; `readyToCommit: false`.

## Steps (implemented)

### 1. Dependency + env

- `npm install openai --legacy-peer-deps` added `openai@^7.82.1` to `package.json` / `package-lock.json`.
- `.env.local.example` now has:

```env
OPENCODE_API_KEY=your_opencode_api_key
OPENCODE_MODEL=iceman-contributor-free
OPENAI_BASE_URL=https://opencode.ai/inference/go/openai/v1
```

Local `.env` contains `OPENCODE_API_KEY=...`, `OPENCODE_MODEL=iceman-contributor-free`, and `OPENAI_BASE_URL=https://opencode.ai/inference/go/openai/v1`.

### 2. LLM wrapper — `src/lib/llm.ts`

- Exports `createOpenCodeClient`, `OPENCODE_USER_AGENT`, `callOpenCodeChat`, `parseMealMessage(input: ParseLlmInput): Promise<ParseLlmResult>`, `buildMessages`, `extractJsonObject`, `normalizeParseResponse`, `normalizeClarifyOptions`, `normalizeClarifyQuestions`, `countAssistantTurns`, `LlmError`, `MAX_CLARIFYING_TURNS = 2`, `OPENCODE_TIMEOUT_MS = 20000`, `DEFAULT_OPENCODE_BASE_URL`, `DEFAULT_OPENCODE_MODEL = "iceman-contributor-free"`. Session ids are generated as `ses_<uuid>` per client via `crypto.randomUUID()`.
- `callOpenCodeChat` uses the `openai` SDK (typed messages, `response_format: { type: "json_object" }`), maps SDK/provider errors to `LlmError`, handles string or array content parts.
- System prompt requires ONLY JSON with shape: `title`, `slot`, `ingredients[{name,amount,unit,calories?}]`, `macros{calories,protein,carbs,fat}`, `assumptions[{label,value,confidence?}]`, `clarifyingQuestions[{question,options:[{label,caloriesDelta}]}]`, `readyToCommit`.
- Prompt asks for 4–5 food-specific clarifying questions (max 5, ordered by calorie impact; e.g. spoon size, bread type, cooking fat/oil, sauces, extra cheese) whenever details are unknown; each has 2–4 options with signed `caloriesDelta`; skips answered/precise details; `readyToCommit=false` while questions remain.
- Context injected: date, requested slot, recent entries (compact, last 10 in last 7 days), current draft, chat history, current user message.
- Extracts JSON even if wrapped in code fences; retries once on invalid JSON with a repair prompt; forced commit after 2 assistant turns.
- Normalization clamps numbers to non-negative ints, ignores invalid ingredients/assumptions, assigns question ids, caps at 5 questions × 4 options, supports legacy single-question output, clamps negative `caloriesDelta` as signed values.

### 3. Parse route — `src/app/api/meals/parse/route.ts`

- `auth()` → DB user (`401`/`404`).
- Validates: `message` 1..1000 chars; optional `date` (`YYYY-MM-DD`, default today UTC); optional `slot`; optional `history` (≤20 turns, roles user/assistant, content ≤4000); optional `currentDraft` (validated via Phase 1 `parseMealPatch` on known fields).
- Loads recent entries from `prisma.mealEntry.findMany` for `[date-7, date]`, newest 10, and maps via `toMealEntryView`.
- Rate limit via `src/lib/parseRateLimit.ts`: in-memory sliding window, 10 requests / 5 min per DB user id → `429 { error: "Too many requests", retryAfter }`.
- Returns `{ draft, clarifyingQuestions, readyToCommit, turnCount }` per contract. `draft` also includes `chatNote` (first user message) and `transcript` (history + user message + joined assistant questions if any).
- Logs failures with `logTelemetry("meal_parse_failure", ...)`.

### 4. Composer components — `src/components/meals/`

- `types.ts` — `SLOTS`, `SLOT_LABELS`, `ComposerMessage`, `ParseResponse`, `ComposerDraft`, `ComposerInitialDraft`, `MealComposerModalProps`.
- `useMealComposer.ts` — state + actions: `draft`, `updateDraft`, `messages`, `recentEntries` (loaded via `fetchMeals(date-6, date)`), `chooseRecent(entry)`, `sendMessage(text)` (POST `/api/meals/parse`; `currentDraft` only sends non-empty fields), `commit()` (POST `/api/meals` or PATCH `/api/meals/[id]`), loading/error states.
- `useSpeechToText.ts` — optional Web Speech API mic (`SpeechRecognition` / `webkitSpeechRecognition`), graceful unsupported callback.
- `MacroBreakdown.tsx` — P/C/F colored split bar (green / blue / amber).
- `ComposerPreviewCard.tsx` — simplified v1 read-only preview: visual placeholder + calorie badge, meal name, date/time line, macro bar, ingredient list with per-item calories, assumptions list (no inline inputs; refine through chat).
- `MealComposerModal.tsx` — Radix `Dialog`; header (back, title, disabled camera button), slot tabs, recent chips, preview card, chat thread, error alert, speech/text input (placeholder switches between “Describe your meal…” and “Refine…”), CTA `Save to <Slot> · <kcal> kcal` (`Save changes` when editing). For the latest assistant message, renders each clarifying question as a small card with selectable option chips (`label` + signed `kcal`); users can pick answers across questions and press **Apply answers (N)** to send one combined chat message (or ignore and tap Save). Mounted only when `open` so state resets naturally.
- `index.ts` — barrel exports.
- `/dashboard/log` page renders a `+ Log meal` button + today's entries with toggle completed, delete, edit (reopens composer with `initialDraft` + `editingId`), refreshing after commit.
- Parse route tolerates placeholder empties in `currentDraft` (skips blank `title`, empty `ingredients`/`assumptions`/`transcript`, blank `chatNote`) so the composer's initial empty draft never causes `title must not be empty`.

### 5. Tests

- `tests/parseRoute.test.ts`: 401/404, body validation (7 cases), invalid JSON, happy path incl. recent entries passed to LLM + transcript/chatNote + 4-question batch, empty currentDraft placeholders tolerated, 2-turn force-commit clears questions, rate limiter 429 after 10, provider 429, 502 generic failure, 500 missing key.
- `tests/llm.test.ts` (mocks the `openai` SDK): `extractJsonObject` (plain/fenced/extra text/invalid), `normalizeParseResponse` (fallbacks, clamping, multi-question batch normalization, option strings/objects, signed deltas, caps, legacy single-question support, 2-turn force commit), `buildMessages`, `callOpenCodeChat` (verifies SDK constructor options: apiKey, baseURL, timeout, maxRetries, `x-opencode-session`/`User-Agent` headers; verifies `chat.completions.create` args incl. model, json_object, reasoning_effort none, max_tokens 2000; base URL override; default model `iceman-contributor-free`; session `ses_<uuid>`; missing key; provider 429 message; 401→502, 5xx→502, timeout→504; array content parts; empty response), `parseMealMessage` (valid, retry on invalid JSON, retry failure).

## Verify

```bash
npx tsc --noEmit   # ✅
npm run lint       # ✅ 0 errors, warnings only
npm test           # ✅ 6 suites, 53/53 tests
npm run build      # ✅ routes /api/meals/parse and /dashboard/log built
```

**Acceptance:**
- Composer (create, refine, clarify options, assumption edit, recent-meal prefill, edit existing entry, delete) works on `/dashboard/log`, pending a model that accepts external calls.
- No existing page/route/component was modified.
- Old Spoonacular stack still builds untouched (removed in Phase 4).
