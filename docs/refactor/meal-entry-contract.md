# Meal Entry Contract (Frozen in Phase 0)

All phases implement this contract. Change it only by agreement before Phase 1 starts.

## Scope for v1

- Meal logging only (no exercise, no recipe catalog, no Spoonacular).
- Creating, editing, completing, deleting meal entries.
- Visuals: `visualMode` defaults to `"none"`. Sketch/photo generation is deferred to v2. Schema fields stay ready for it.
- Guided AI refine: max 2 clarifying turns, then commit best-effort draft.

## Prisma additions (Phase 1)

Additive only — keep all existing models until Phase 4.

```prisma
model MealEntry {
  id            String   @id @default(uuid())
  userId        String
  date          String   // local calendar day, "YYYY-MM-DD"
  timestamp     DateTime @default(now()) // UTC
  slot          String   // "breakfast" | "lunch" | "snack" | "dinner"
  title         String
  ingredients   Json     // Ingredient[]
  macros        Json     // MacroSnapshot
  assumptions   Json?    // Assumption[]
  visualUrl     String?
  visualMode    String   @default("none") // "none" | "sketch" | "photo"
  chatNote      String?
  transcript    Json?    // ChatTurn[]
  completed     Boolean  @default(true)
  sourceEntryId String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  user          User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId, date])
  @@index([userId, timestamp])
}
```

Add to `User`:
- `sex String?` — optional, used only for TDEE formula. Values: `"male" | "female" | null`.
- `mealEntries MealEntry[]`

## Shared types

```ts
type Slot = "breakfast" | "lunch" | "snack" | "dinner";
type VisualMode = "none" | "sketch" | "photo";

interface Ingredient {
  name: string;
  amount: number;
  unit: string;
  calories?: number;   // per line item when available (preview + progress breakdown)
  note?: string;
}

interface ClarifyOption {
  label: string;          // e.g. "1 tsp"
  caloriesDelta?: number; // e.g. +35
}

interface MacroSnapshot {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface Assumption {
  label: string;        // e.g. "ghee"
  value: string;        // e.g. "1 tsp"
  confidence?: "low" | "medium" | "high";
}

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

interface MealEntryView {
  id: string;
  date: string;          // YYYY-MM-DD
  timestamp: string;     // ISO UTC
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualUrl: string | null;
  visualMode: VisualMode;
  chatNote: string | null;
  transcript: ChatTurn[] | null;
  completed: boolean;
  sourceEntryId: string | null;
}

interface MealDraft {
  date: string;
  timestamp?: string;
  slot: Slot;
  title: string;
  ingredients: Ingredient[];
  macros: MacroSnapshot;
  assumptions: Assumption[];
  visualMode?: VisualMode;
  chatNote?: string;
  transcript?: ChatTurn[];
  sourceEntryId?: string;
}

interface MacroTargets {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}
```

## Date and timezone policy

- `date` is the **user's local calendar day** sent by the client as `YYYY-MM-DD`.
- `timestamp` is `new Date().toISOString()` (UTC).
- Week/date math on `YYYY-MM-DD` strings must use UTC-safe helpers (`src/lib/mealDate.ts`), never server-local `getDay()`/`setHours()`.
- Validate all date inputs with `/^\d{4}-\d{2}-\d{2}$/`.
- Week starts according to `UserPreference.weekStartDay` (default `1` = Monday).

## Calorie and macro targets

Computed server-side in `src/lib/nutritionTargets.ts` from the `User` profile:

1. **BMR (Mifflin-St Jeor):**
   - male: `10*weight + 6.25*height - 5*age + 5`
   - female: `10*weight + 6.25*height - 5*age - 161`
   - sex missing: average of the two (`-78` constant instead of `+5` / `-161`)
2. **TDEE:** BMR × activity factor:
   - Sedentary `1.2`, Lightly Active `1.375`, Moderately Active `1.55`, Very Active `1.725`, Athlete `1.9`
3. **Goal adjustment** from `User.goals` string (comma-separated multi-select):
   - contains `"Lose Weight"` → `× 0.85`
   - else contains `"Build Muscle"` or `"Gain Strength"` → `× 1.10`
   - else `× 1.0`
4. **Macro split of calories:** protein 30% (÷4), fat 30% (÷9), carbs 40% (÷4), rounded.
5. **Fallback** if age/weight/height missing: `{ calories: 2000, protein: 150, carbs: 250, fat: 65 }`.
6. Round calorie/protein/carbs/fat to integers.

## REST API

All routes authenticate with Clerk `auth()` and resolve the DB user by `clerkId`. Missing auth → `401`; unknown DB user → `404`. Error shape: `{ error: string }`.

### `GET /api/meals?from=YYYY-MM-DD&to=YYYY-MM-DD`

`from`/`to` optional: if both omitted, return the last 7 days ending today (fallback `new Date().toISOString().slice(0, 10)`). If only one is provided → `400`.

Response `200`:

```json
{
  "entries": ["MealEntryView"],
  "targets": { "calories": 2100, "protein": 158, "carbs": 210, "fat": 70 },
  "dailyTotals": {
    "2026-12-24": { "calories": 620, "protein": 32, "carbs": 71, "fat": 19 }
  }
}
```

Sorted by `date asc, timestamp asc`. Cached in Redis under `meals:{userId}:{from}:{to}:v{version}` using `getUserCacheVersion` from `@/lib/redis`; invalidate with `invalidateUserCache(user.id)` after writes.

### `POST /api/meals`

Body: `MealDraft`. Validates date format, slot enum, non-empty title/ingredients, numeric macros. Normalizes/clamps numbers (calories ≥ 0). Creates entry, calls `invalidateUserCache(user.id)`. Response `201` `MealEntryView`.

### `GET /api/meals/[id]`

Owner-scoped (`where: { id, userId }`). `404` if not found/not owner. Response `200` `MealEntryView`.

### `PATCH /api/meals/[id]`

Body: partial of `title`, `slot`, `timestamp`, `ingredients`, `macros`, `assumptions`, `visualUrl`, `visualMode`, `chatNote`, `transcript`, `completed`, `date`. Owner-scoped. Calls `invalidateUserCache(user.id)`. Response `200` `MealEntryView`.

### `DELETE /api/meals/[id]`

Owner-scoped. Calls `invalidateUserCache(user.id)`. Response `200` `{ "success": true }`.

### `POST /api/meals/parse` (Phase 2)

Request:

```json
{
  "message": "same oat bowl, 1 banana instead of half",
  "date": "2026-12-24",
  "slot": "breakfast",
  "history": [{ "role": "user", "content": "..." }],
  "currentDraft": null
}
```

Server loads recent entries (last 7 days) itself for context; client never supplies recent entries.

Response `200`:

```json
{
  "draft": {
    "date": "2026-12-24",
    "slot": "breakfast",
    "title": "Oat bowl with banana",
    "ingredients": [
      { "name": "oats", "amount": 40, "unit": "g" },
      { "name": "milk", "amount": 200, "unit": "ml" },
      { "name": "banana", "amount": 1, "unit": "piece" }
    ],
    "macros": { "calories": 410, "protein": 18, "carbs": 62, "fat": 10 },
    "assumptions": [
      { "label": "ghee", "value": "1 tsp", "confidence": "low" }
    ],
    "visualMode": "none"
  },
  "clarifyingQuestion": "Was the ghee 1 tsp or 1 tbsp?",
  "clarifyingOptions": [
    { "label": "1 tsp", "caloriesDelta": 35 },
    { "label": "1 tbsp", "caloriesDelta": 100 }
  ],
  "readyToCommit": false,
  "turnCount": 1
}
```

Rules:
- `clarifyingQuestion` null and `readyToCommit: true` when confident or when client indicates final turn (`history` length ≥ 2 assistant turns).
- `draft` always returned (partial update allowed; merge into client draft).
- `turnCount` from request history length (assistant turns).
- Rate limit: max 10 requests/user/5 min; over limit → `429 { error, retryAfter? }`.
- Timeout LLM call at 20s; retry once on invalid JSON; return `502` if provider fails.
- `message` max 1000 chars; else `400`.
