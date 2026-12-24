# Phase 2 — Conversational Composer + LLM Parse

**Goal:** Build the chat-driven meal composer (voice/text → structured draft → live preview card → refine → commit) and the structured-output LLM endpoint.

**Depends on:** Phase 1 (for `/api/meals` + `MealEntry` schema/generated client). UI components can be started earlier against the contract.

**Owns:**
- `package.json`, lockfile (add LLM dependency only)
- `.env.local.example` (add LLM vars; remove `SPOONACULAR_API_KEY` line)
- `src/lib/llm.ts` (new)
- `src/app/api/meals/parse/route.ts` (new)
- `src/components/meals/**` (new; owns entire directory)
- `src/app/dashboard/log/page.tsx` (new standalone test route)
- `tests/parseRoute.test.ts` (new)

**Does not touch:** `src/app/api/meals/**` (Phase 1), `.env.local` (local secrets only), any existing page/component.

## Steps

### 1. Dependency + env

- Add `openai` (or chosen provider SDK) to `package.json` using the repo's package manager (`npm install openai` or `bun add openai`), and commit the updated lockfile.
- In `.env.local.example`, add:
  ```env
  # LLM (meal parsing)
  OPENAI_API_KEY=your_openai_api_key
  OPENAI_MODEL=gpt-4o-mini
  ```
  and remove the `SPOONACULAR_API_KEY` block (single owner of this file; Phase 4 won't edit it).
- Ensure `.env.local` has the key locally (gitignored).

### 2. LLM wrapper — `src/lib/llm.ts`

- Export `parseMealMessage({ message, history, currentDraft, date, slot, recentEntries }): Promise<ParseResult>` (provider-agnostic interface).
- Use `openai.responses.create` / `chat.completions.create` with `response_format: { type: "json_schema", ... }` (or JSON mode) forcing the contract JSON:
  `{ draft, clarifyingQuestion, clarifyingOptions, readyToCommit }`.
- System prompt rules:
  - Estimate ingredients and macros for the described meal; respect `currentDraft` as base for edits.
  - Use `recentEntries` for phrases like *"same oat bowl"*: copy the matching recent entry's ingredients/macros and apply the requested delta (e.g., *"1 banana instead of half"*).
  - Ask at most one concise `clarifyingQuestion` only when ambiguity materially changes calories/macros (portion, oil/ghee, sugar, milk type). Include up to 3 options.
  - If no ambiguity or `history` already has ≥ 2 assistant turns, return `clarifyingQuestion: null` and `readyToCommit: true`.
  - Set `visualMode: "none"` (v1).
  - Return assumptions for anything estimated with `{ label, value, confidence }`.
- Timeout 20s (`AbortSignal.timeout(20000)`); retry once on invalid JSON with a repair prompt.
- Validate output shape in code; throw typed error on failure.

### 3. Parse route — `src/app/api/meals/parse/route.ts`

- `auth()` → DB user (`401`/`404`).
- Validate body: `message` string 1..1000 chars; optional `date` valid `YYYY-MM-DD` (default today); optional `slot` in enum; optional `history` array of `{ role: "user" | "assistant", content }`; optional `currentDraft` matching draft shape.
- Server loads recent entries: `prisma.mealEntry.findMany({ where: { userId, date: { gte: sevenDaysAgoKey } }, orderBy: { timestamp: "desc" }, take: 10 })`.
- Rate limit per user: simple in-memory sliding window (max 10 requests / 5 min) keyed by userId. Over limit → `429 { error, retryAfter? }`. (Note: approximate on serverless; add Upstash limiter later if needed.)
- Call `parseMealMessage`; ensure `draft.date` uses request date or today; ensure `visualMode: "none"`; increment `turnCount` from assistant turns in `history`.
- Force `readyToCommit: true` and `clarifyingQuestion: null` when assistant turns in history ≥ 2.
- Return `ParseResponse` exactly as contract. On provider/parse failure → `502 { error: "Could not parse meal" }`; log via `logTelemetry("meal_parse_failure", ...)`.

### 4. Composer components — `src/components/meals/`

Build self-contained client components (keep dir owned by Phase 2; export everything needed by pages):

- `types.ts` — re-export contract types local to composer.
- `MealComposerModal.tsx` — props:
  ```ts
  interface MealComposerModalProps {
    open: boolean;
    onClose: () => void;
    date: string;                    // YYYY-MM-DD
    slot?: Slot;                     // preselected slot
    initialDraft?: Partial<MealDraft>; // used for edit or recent-meal prefill
    editingId?: string | null;       // if set, commits via PATCH /api/meals/[id]
    onCommitted?: (entry: MealEntryView) => void;
  }
  ```
  - Uses existing Radix `Dialog`/`Sheet`/`Button`/`Input` primitives.
  - **Recent meals row:** fetch `GET /api/meals?from=<7 days ago>&to=<date>`; show chips; click loads entry fields into draft (`sourceEntryId = entry.id`, `chatNote = "same as ..."`). Never auto-commit.
  - **Input area:** text input/textarea + send; microphone button using `window.SpeechRecognition || window.webkitSpeechRecognition` — hide/disable if unsupported. Enter sends; speaker state shown.
  - **Chat thread:** user + assistant messages; show `clarifyingQuestion` with `clarifyingOptions` as quick-reply buttons.
  - **Live preview card** (always visible once draft has title/ingredients):
    - title, slot, date, timestamp display
    - ingredient chips/rows (name + amount + unit)
    - macro breakdown (calories, protein, carbs, fat)
    - **editable assumptions** — click assumption row to edit `value` inline; edits update local draft and are included on commit.
    - `visualMode === "none"` placeholder: no image required.
  - **Commit button** (label `Add` or `Save`) — enabled only when `readyToCommit` and draft has title + ingredients; POST `/api/meals` (or PATCH `/api/meals/[id]` when `editingId`). Disable while submitting; show error inline on failure.
  - **Turn limit:** after 2 assistant turns, hide question input? Keep input allowed but server forces `readyToCommit`; show "Looks good — edit anything or tap Add."
  - Reset state when opened (unless `initialDraft` given).
  - On success: call `onCommitted(entry)` and `onClose()`.
  - Also support delete? No — page handles delete via `deleteMeal`.
- Optional small subcomponents in same dir: `ComposerPreviewCard.tsx`, `RecentMealChips.tsx`, `MacroBreakdown.tsx`, `useMealComposer.ts` (state machine: draft, history, turns, loading, error, commit).
- Export `MealComposerModal` (named + optional `index.ts` owned solely by Phase 2).

### 5. `/dashboard/log` test route

Create `src/app/dashboard/log/page.tsx`:
- Client page rendering a button to open `MealComposerModal` for today + a simple list of today's entries from `GET /api/meals?from=today&to=today`.
- After commit, refresh list. Used to verify the composer independently; Phase 3 mounts the same modal from real pages and can leave this route as a debug tool.

### 6. Tests — `tests/parseRoute.test.ts`

Mock `@/lib/llm` and Prisma:
- 401 unauthorized; 400 invalid/missing message; 400 long message.
- Happy path returns `draft`, `readyToCommit`, `turnCount`.
- Forces `readyToCommit: true` when history has ≥2 assistant turns.
- Rate limit returns 429 after threshold (reset limiter between tests via exported test hook or unique user IDs).
- LLM failure → 502.

## Verify

```bash
npx tsc --noEmit && npm run lint && npm test && npm run build
```

Manual: open `/dashboard/log` → click **+** → type *"2 eggs and toast with butter"* → answer/accept draft → **Add** → entry appears in list; verify via `GET /api/meals`.

**Acceptance:** full compose→refine→commit loop works on `/dashboard/log`; no existing page changed; tests green.
