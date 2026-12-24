# UI Reference Notes (From User Screenshots, 2026-12-24)

Reference only — not a pixel spec. Used to guide Phase 2 composer and Phase 3 progress/dashboard components.

## Log Meal composer (`10416.png`)

- Header: back, **Log meal**, camera/photo button.
- Slot tabs: Breakfast / Lunch / Snack / Dinner.
- Preview card:
  - visual slot at top with **calorie badge** (`295 kcal`); reference shows a minimal line sketch (v1 visualMode = `none`; reserve the slot)
  - title + editable **date/time** (`Dec 23 · 8:15 AM`)
  - **macro split bar**: `P 16g | C 24g | F 14g` (green / blue / orange-brown)
  - **ingredient rows with per-item calories**
- Refine thread:
  - user utterance bubble
  - assistant **batch of 4–5 food-specific clarifying questions** (e.g. mayo spoon size, bread type, cooking fat/oil, cheese/extras), each with selectable option chips showing signed calorie impact (`2 teaspoons -127 kcal`, `2 tablespoons 0 kcal`, `Fried with 1 tbsp +100 kcal`)
  - one **Apply answers** action sends selected answers together; users can also type or ignore and tap Save
- Bottom:
  - “Speak or type to refine…” input + mic + send
  - primary CTA with summary: `Save to Breakfast · 295 kcal`

## Progress (`pasted-image-1.png`)

- Header: brand, week range picker (`Dec 17 – 23`), avatar.
- Range toggle: `7D / 14D / 30D`.
- Summary card: **Daily average** vs **Daily target**, weekly bars with dashed target line, current day highlighted.
- **Average macros** card: stacked split bar + `Protein / Carbs / Fat` with `of Xg` targets.
- Stat cards: **Days logged** (`7 of 7`, current streak) and **Weekly balance** (`−540 kcal`, Under target).
- Mobile bottom nav: `Today / Weekly / Progress`.

## Contract/plan impact (already reflected where noted)

- `Ingredient.calories?` and `ClarifyOption` added to `meal-entry-contract.md`.
- Progress aggregation can be served by `GET /api/meals` range responses (dailyTotals + targets). Weekly balance = sum of completed targets minus consumed (or consumed minus target); lock in implementation during Phase 3.
- Mobile bottom nav and `progress-tracker` redesign are Phase 3+ UI work; not required to satisfy Phase 1/2 contracts.
