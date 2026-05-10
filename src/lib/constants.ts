// src/lib/constants.ts

// === Suwayomi backend ===
//
// Yomi parla con un'istanza locale di Suwayomi-Server (Docker container).
// L'URL è configurabile via env per casi d'uso futuri (deploy custom),
// ma il default per dev locale è localhost:4567.
export const SUWAYOMI_BASE_URL: string =
  import.meta.env.VITE_SUWAYOMI_URL ?? 'http://localhost:4567';

export const SUWAYOMI_GRAPHQL_ENDPOINT: string = `${SUWAYOMI_BASE_URL}/api/graphql`;

// Source ID di MangaWorld italiana, scoperto in Task 1 Step 2 via la query
// `{ sources { nodes { id name lang } } }`. È una stringa hash long.
export const MANGAWORLD_SOURCE_ID: string = '7114846210461894145';

// === UI / behavior ===
export const SEARCH_DEBOUNCE_MS = 300;
export const PROGRESS_DEBOUNCE_MS = 800;
