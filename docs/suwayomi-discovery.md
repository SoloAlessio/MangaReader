# Suwayomi discovery (Task 1) — 2026-05-10

## IDs scoperti

- MangaWorld Source ID: `7114846210461894145` (LongString)
- Naruto Manga ID:      `17`
- One Piece Manga ID:   `1`
- Vagabond Manga ID:    `43`

## Schema notes (deviazioni dal plan originale)

1. **`fetchSourceManga` è una Mutation, non una Query**. Il plan dichiarava `FETCH_SOURCE_MANGA` come `query`. Va rinominato in `mutation`.
2. **`thumbnailUrl` torna come path relativo**: `/api/v1/manga/17/thumbnail` (non URL CDN assoluto). I mapper devono prependere `SUWAYOMI_BASE_URL` quando inizia con `/`.
3. **`fetchChapterPages.pages` torna come path relativi**: `/api/v1/manga/17/chapter/1/page/0`. `mapChapterPages` deve prependere `SUWAYOMI_BASE_URL`.
4. **`pageCount` è `-1`** per chapter mai aperti. `mapChapter` con `> 0 ? ... : null` gestisce già correttamente.
5. **`sourceOrder` è 1-based**, non 0-based. Coerente con la struttura URL `/chapter/1/page/0`.
6. **`/api/v1/about` torna 404** in questa build. Solo GraphQL è usabile per discovery.
7. **`status: "UNKNOWN"`** anche dopo `initialized: true`. `mapStatus` default → `'unknown'` OK.

## Verifiche thumbnail proxy

Tutti i 3 manga rispondono `200 image/jpeg` su `http://localhost:4567/api/v1/manga/<id>/thumbnail`.
