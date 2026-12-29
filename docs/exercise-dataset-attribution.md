# Exercise Dataset Attribution

Thrive's exercise library uses the open exercise dataset
[`hasaneyldrm/exercises-dataset`](https://github.com/hasaneyldrm/exercises-dataset)
(1,324 exercises).

## Data

Exercise names, body-part/equipment/target metadata, and English instructions
are from the dataset and are distributed under the repository's **MIT License**
(© 2026 Hasan Emir Yıldırım). Thrive bundles a trimmed English-only copy at
`src/data/exercises.json`.

## Exercise media

The 180×180 thumbnails (`public/exercises/images/`) and animation GIFs
(loaded on demand from the dataset's CDN) are the property of
**Gym visual** and are redistributed by the dataset with permission at
180×180 resolution only.

> **© Gym visual — https://gymvisual.com/**

Attribution is kept visible in the exercise library and exercise detail views
(`src/lib/exerciseTypes.ts` → `EXERCISE_MEDIA_ATTRIBUTION`). Reuse of the media
is governed by [Gym visual's Terms & Conditions](https://gymvisual.com/content/3-terms-and-conditions-of-use);
see the dataset's `NOTICE.md` and `LICENSE`.

## Delivery notes

- Thumbnails are served locally from `/exercises/images/...` with immutable
  cache headers.
- Animation GIFs are loaded lazily only when an exercise detail view opens,
  from `https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main/videos/...`.
- Updated: 2026-12-29.
