# Phase 2 — Conversational Composer + LLM Parse

**Goal:** Build the chat-driven meal composer (voice/text → structured draft → live preview card → refine → commit) and the structured-output LLM endpoint.

**Status:** ✅ Completed 2026-12-24 (mocked tests + live endpoint check; live chat call blocked by OpenCode free-tier restriction, see notes).

**Depends on:** Phase 1 (for `/api/meals` + `MealEntry` schema/generated client).

**Owns:**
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
- **URL:** `${OPENCODE_BASE_URL}/chat/completions`, default `https://opencode.ai/inference/openai/v1/chat/completions`.
- **Model:** `OPENCODE_MODEL`, default `hy4-flash-free`.
- **Auth/env:** `OPENCODE_API_KEY` required; optional `OPENCODE_BASE_URL`.
- **Request headers:** `Authorization: Bearer <key>`, `Content-Type: application/json`, `x-opencode-session`, `User-Agent`.
- **Request body:** `{ model, messages, temperature: 0.2, max_tokens: 1500, response_format: { type: "json_object" } }`.
- **No npm dependency** — plain `fetch` with `AbortSignal.timeout(20000)`.

### Live check note (2026-12-24)

- `GET https://opencode.ai/inference/openai/v1/models` with the `.env` key → `200` (145 models, `hy4-flash-free` present, free, `api.chat-completions.base_url = https://opencode.ai/inference/openai/v1`).
- `POST .../chat/completions` with `hy4-flash-free` (and other free models) → `429 FreeUsageLimitError: Free usage limit reached. Free models work in OpenCode (https://opencode.ai); subscribe to OpenCode Go to keep going...`.
- So the integration is wired correctly, but free models can't be called by external clients. To get live responses, use an OpenCode Go/paid model (set `OPENCODE_MODEL`), or replace the client later.
- Wrapper maps provider `429` → route `429` with provider message; other provider errors → `502 Could not parse meal`; missing key → `500`.

## Steps (implemented)

### 1. Env

`.env.local.example` now has:

```env
OPENCODE_API_KEY=your_opencode_api_key
OPENCODE_MODEL=hy4-flash-free
OPENCODE_BASE_URL=https://opencode.ai/inference/openai/v1
```

Local `.env` already contains `OPENCODE_API_KEY=...` and `OPENCODE_MODEL=hy4-flash-free`.

### 2. LLM wrapper — `src/lib/llm.ts`

- Exports `parseMealMessage(input: ParseLlmInput): Promise<ParseLlmResult>`, `callOpenCodeChat(messages)`, `buildMessages`, `extractJsonObject`, `normalizeParseResponse`, `normalizeClarifyOptions`, `countAssistantTurns`, `LlmError`, `MAX_CLARIFYING_TURNS = 2`, constants `DEFAULT_OPENCODE_BASE_URL`, `DEFAULT_OPENCODE_MODEL`.
- System prompt requires ONLY JSON with shape: `title`, `slot`, `ingredients[{name,amount,unit,calories?}]`, `macros{calories,protein,carbs,fat}`, `assumptions[{label,value,confidence?}]`, `clarifyingQuestion|null`, `clarifyingOptions[{label,caloriesDelta?}]`, `readyToCommit`.
- Context injected: date, requested slot, recent entries (compact, last 10 in last 7 days), current draft, chat history, current user message.
- Extracts JSON even if wrapped in code fences; retries once on invalid JSON with a repair prompt; timeout 20s; forced commit after 2 assistant turns.
- Normalization clamps numbers to non-negative ints, ignores invalid ingredients/assumptions, caps clarify options at 4.

### 3. Parse route — `src/app/api/meals/parse/route.ts`

- `auth()` → DB user (`401`/`404`).
- Validates: `message` 1..1000 chars; optional `date` (`YYYY-MM-DD`, default today UTC); optional `slot`; optional `history` (≤20 turns, roles user/assistant, content ≤4000); optional `currentDraft` (validated via Phase 1 `parseMealPatch` on known fields).
- Loads recent entries from `prisma.mealEntry.findMany` for `[date-7, date]`, newest 10, and maps via `toMealEntryView`.
- Rate limit via `src/lib/parseRateLimit.ts`: in-memory sliding window, 10 requests / 5 min per DB user id → `429 { error: "Too many requests", retryAfter }`.
- Returns `{ draft, clarifyingQuestion, clarifyingOptions, readyToCommit, turnCount }` per contract. `draft` also includes `chatNote` (first user message) and `transcript` (history + user message + assistant question if any).
- Logs failures with `logTelemetry("meal_parse_failure", ...)`.

### 4. Composer components — `src/components/meals/`

- `types.ts` — `SLOTS`, `SLOT_LABELS`, `ComposerMessage`, `ParseResponse`, `ComposerDraft`, `ComposerInitialDraft`, `MealComposerModalProps`.
- `useMealComposer.ts` — state + actions: `draft`, `updateDraft`, `updateAssumption`, `messages`, `recentEntries` (loaded via `fetchMeals(date-6, date)`), `chooseRecent(entry)`, `sendMessage(text)` (POST `/api/meals/parse`), `commit()` (POST `/api/meals` or PATCH `/api/meals/[id]`), loading/error states.
- `useSpeechToText.ts` — optional Web Speech API mic (`SpeechRecognition` / `webkitSpeechRecognition`), graceful unsupported callback.
- `MacroBreakdown.tsx` — P/C/F colored split bar (green / blue / amber).
- `ComposerPreviewCard.tsx` — visual placeholder + calorie badge, editable title, editable date/time, macro bar, ingredient list with per-item calories, editable assumptions.
- `MealComposerModal.tsx` — Radix `Dialog`; header (back, title, disabled camera button), slot tabs, recent chips, preview card, chat thread with clarify options (`label` + `+N kcal`), error alert, speech/text input, CTA `Save to <Slot> · <kcal> kcal` (`Save changes` when editing). Mounted only when `open` so state resets naturally.
- `index.ts` — barrel exports.
- `/dashboard/log` page renders a `+ Log meal` button + today's entries with toggle completed, delete, edit (reopens composer with `initialDraft` + `editingId`), refreshing after commit.

### 5. Tests

- `tests/parseRoute.test.ts`: 401/404, body validation (7 cases), invalid JSON, happy path incl. recent entries passed to LLM + transcript/chatNote, 2-turn force-commit, rate limiter 429 after 10, provider 429, 502 generic failure, 500 missing key.
- `tests/llm.test.ts`: `extractJsonObject` (plain/fenced/extra text/invalid), `normalizeParseResponse` (fallbacks, clamping, clarify option normalization, 2-turn force commit), `buildMessages`, `callOpenCodeChat` (URL/headers/body, base URL override, missing key, provider 429 message, 502/504 mapping, array content parts), `parseMealMessage` (valid, retry on invalid JSON, retry failure).

## Verify

```bash
npx tsc --noEmit   # ✅
npm run lint       # ✅ 0 errors, warnings only
npm test           # ✅ 6 suites, 49/49 tests
npm run build      # ✅ routes /api/meals/parse and /dashboard/log built
```

**Acceptance:**
- Composer (create, refine, clarify options, assumption edit, recent-meal prefill, edit existing entry, delete) works on `/dashboard/log`, pending a model that accepts external calls.
- No existing page/route/component was modified.
- Old Spoonacular stack still builds untouched (removed in Phase 4).
