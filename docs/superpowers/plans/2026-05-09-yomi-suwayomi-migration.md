# Yomi · Suwayomi Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Sostituire il data layer di Yomi: da `api.mangadex.org` a un backend Suwayomi (Docker locale) con extension MangaWorld italiana. Risultato: catalogo italiano completo (Naruto, classici, ecc.) con tutti i capitoli, dal primo all'ultimo. UI invariata al 100%.

**Architecture:** SPA Vite + React invariata. Cambia solo `services/mangadex/*` → `services/suwayomi/*` + adattamenti minori in tipi/hook/componenti che dipendevano da campi MangaDex-specific (`originalLanguage`, `ratingScore`, `coverFile`/`buildCoverUrl`). GraphQL via `graphql-request`. Le immagini sono servite tramite proxy Suwayomi (`/api/v1/manga/:id/chapter/:idx/page/:n`).

**Tech Stack:** React 18 · Vite 5 · TS 5 · Tailwind 3 · Framer Motion 11 · React Router 6 · TanStack Query 5 · Zustand 4 + persist + migrate · `graphql-request` 7 (NEW) · lucide-react · Vitest

**Spec di riferimento:** `docs/superpowers/specs/2026-05-09-yomi-suwayomi-migration-design.md`

**Prerequisito già soddisfatto:** Suwayomi-Server in Docker su `localhost:4567` con extension **MangaWorld italiana** installata. Verifica al volo:
```bash
curl -s http://localhost:4567/api/v1/about | head -c 100
```
Atteso: JSON con `"name":"Suwayomi-Server"`. Se fallisce, riavviare il container con `docker start suwayomi`.

---

## Strategia di migrazione

Branch corrente: `feat/react-migration` (32 task migrazione React già committati). Continuiamo sullo stesso branch.

L'app è in stato funzionante con MangaDex. Il piano è strutturato in modo che dopo Task 1-2 il progetto **continua a compilare** anche se l'API è stata aggiunta ma non ancora wireata (il vecchio path MangaDex resta operativo). Il "big switch" avviene a partire da Task 13 (hooks update). Da Task 20 (cleanup) MangaDex sparisce per sempre.

## File map

```
src/services/suwayomi/                          [NEW]
├── client.ts                                   // GraphQL request wrapper, error class
├── queries.ts                                  // 6 query/mutation strings
├── types.ts                                    // Suwayomi GraphQL response types
├── image-url.ts                                // buildPageUrl, buildThumbnailProxyUrl
├── mappers.ts                                  // mapManga, mapChapter, mapChapterPages
├── manga.ts                                    // listTrending, getManga, searchManga, listManga
├── chapter.ts                                  // listChapters, getChapterPages, listNewReleases
├── index.ts                                    // barrel
└── __tests__/
    ├── image-url.test.ts                       // unit test
    └── mappers.test.ts                         // unit test

src/services/mangadex/                          [DELETE intera cartella]

src/lib/
├── constants.ts                                [MODIFY: remove MANGADEX_*, COVER_SIZES; add SUWAYOMI_BASE_URL, MANGAWORLD_SOURCE_ID]
└── useNumericParam.ts                          [NEW: helper per parsare :id string a number]

src/types/manga.ts                              [MODIFY: id: number, thumbnailUrl, sourceId, realUrl, sourceOrder; rimuovi originalLanguage, ratingScore, followedCount, coverFile]

src/data/featuredHero.ts                        [MODIFY: 3 IDs Suwayomi numerici]

src/components/ui/CoverImage.tsx                [MODIFY: usa thumbnailUrl direttamente]

src/hooks/
├── useReadingDirection.ts                      [MODIFY: sempre RTL salvo override]
├── useManga.ts                                 [MODIFY: import path]
├── useMangaCatalog.ts                          [MODIFY: import path + signature]
├── useChapters.ts                              [MODIFY: import path + signature numerica]
├── useChapterPages.ts                          [MODIFY: import path + signature numerica]
├── useTrending.ts                              [MODIFY: import path]
├── useNewReleases.ts                           [MODIFY: import path]
├── useSearch.ts                                [MODIFY: import path]
└── useTags.ts                                  [DELETE: non più disponibile da Suwayomi nello stesso shape]

src/store/libraryStore.ts                       [MODIFY: version 1→2 con migrate function]

src/pages/
├── HomePage.tsx                                [MODIFY: continueIds parsati come number]
└── MangaDetailPage.tsx                         [MODIFY: useNumericParam]

src/components/home/
├── Hero.tsx                                    [MODIFY: rimuovi useMangaCatalog stat, label statica]
├── HeroMeta.tsx                                [MODIFY: rimuovi prop totalManga, label statica "Catalogo MangaWorld"]
├── HeroCovers.tsx                              [MODIFY: featured fallback su top trending]
├── TrendingCard.tsx                            [MODIFY: rimuovi rating score, mostra solo genere]
├── ContinueCard.tsx                            [MODIFY: chapterId/page tipi compatibili]
└── NewItem.tsx                                 [no changes — manga/chapter già OK]

.env.example                                    [NEW: VITE_SUWAYOMI_URL=http://localhost:4567]
.gitignore                                      [MODIFY: aggiungi .env.local]
package.json                                    [MODIFY: aggiungi graphql-request]
```

## Convenzioni di verifica

```bash
cd /Users/alessiobelcastro/Desktop/mangaReader

# Verifica tipi
npx tsc --noEmit

# Verifica lint
npm run lint

# Verifica build
npm run build

# Verifica test
npm test

# Verifica live (Suwayomi running su :4567)
npm run dev
```

I commit usano sempre HEREDOC per il messaggio (default git config = Alessio). Working directory implicita: `/Users/alessiobelcastro/Desktop/mangaReader`.

---

## Phase A — Discovery & setup (Tasks 1-3)

### Task 1: Scoperta Suwayomi schema + IDs reali

**Files:**
- Read-only: nessun file modificato in questo task. Output: 3 valori numerici/stringa che useremo in Task 3.

Scoperta dei 4 valori che ci servono **hardcoded** nel codice:
1. **Source ID** di MangaWorld italiana (stringa hash, es. `"1998944621"`)
2. **Manga ID** di Naruto in Suwayomi (numerico)
3. **Manga ID** di One Piece in Suwayomi (numerico)
4. **Manga ID** di Vagabond in Suwayomi (numerico)

Questi 4 valori vengono salvati in `lib/constants.ts` (Source) e `data/featuredHero.ts` (Manga IDs) nei task successivi.

- [ ] **Step 1: Verifica Suwayomi running**

```bash
curl -s http://localhost:4567/api/v1/about | head -c 200
```
Atteso: JSON che inizia con `{"name":"Suwayomi-Server"...`. Se fallisce, `docker start suwayomi`.

- [ ] **Step 2: Trova Source ID di MangaWorld**

```bash
curl -s 'http://localhost:4567/api/graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"{ sources { nodes { id name lang } } }"}' \
  | python3 -m json.tool
```

Atteso: JSON con `"sources": { "nodes": [...] }`. Cerca l'entry con `name` contenente "MangaWorld" e `lang: "it"`. Annota l'`id` (es. `"1998944621"` come long string).

Se la query GraphQL fallisce con errore di schema, prova in alternativa:
```bash
curl -s 'http://localhost:4567/api/v1/source/list' | python3 -m json.tool
```
e cerca la entry MangaWorld italiana.

**Salva il valore trovato per Task 3** (lo chiameremo `MW_SOURCE_ID` nelle istruzioni successive).

- [ ] **Step 3: Trova i 3 Manga IDs (Naruto, One Piece, Vagabond)**

Per ciascuno dei tre titoli, esegui una search nel source MangaWorld e prendi il primo risultato:

```bash
# Sostituisci <MW_SOURCE_ID> con il valore di Step 2 (incluse le virgolette se è long)
curl -s 'http://localhost:4567/api/graphql' \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "query Search($source: LongString!, $query: String!) { fetchSourceManga(input: { source: $source, type: SEARCH, query: $query, page: 1 }) { mangas { id title } } }",
    "variables": { "source": "<MW_SOURCE_ID>", "query": "Naruto" }
  }' | python3 -m json.tool | head -30
```

Ripeti per "One Piece" e "Vagabond". Per ciascuno, prendi l'`id` (numerico) della prima entry rilevante (controlla che il `title` corrisponda davvero — la search potrebbe restituire spin-off come "Naruto Gaiden" prima del Naruto principale; se serve, scegli manualmente).

Se la query non funziona così, prova varianti senza `type: SEARCH`:
```bash
'{"query":"query { source(id: \"<MW_SOURCE_ID>\") { search(query: \"Naruto\", page: 1) { mangas { id title } } } }"}'
```

**Salva i 3 valori numerici per Task 7**: `NARUTO_ID`, `OP_ID`, `VAGABOND_ID`.

- [ ] **Step 4: Verifica raggiungibilità immagini proxy**

Suwayomi serve le copertine via `/api/v1/manga/<id>/thumbnail`. Verifica con uno dei 3 IDs trovati:

```bash
# Sostituisci <NARUTO_ID> con il valore reale (numerico)
curl -s -I "http://localhost:4567/api/v1/manga/<NARUTO_ID>/thumbnail" | head -5
```

Atteso: `HTTP/1.1 200 OK` e un `content-type: image/...`. Se torna 404, il manga non è ancora in cache nel DB Suwayomi (lazy fetch). Esegui prima:
```bash
curl -s 'http://localhost:4567/api/graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"mutation { fetchManga(input: { id: <NARUTO_ID> }) { manga { id title } } }"}'
```
Poi riprova il thumbnail.

- [ ] **Step 5: Documenta i valori trovati**

Aggiungi un commento in cima a `docs/superpowers/specs/2026-05-09-yomi-suwayomi-migration-design.md` con i 4 valori (per riferimento futuro), oppure scrivili in un file scratch `docs/suwayomi-discovery.md`:

```bash
cat > docs/suwayomi-discovery.md <<EOF
# Suwayomi discovery (Task 1) — $(date +%Y-%m-%d)

- MangaWorld Source ID: <MW_SOURCE_ID>
- Naruto Manga ID:      <NARUTO_ID>
- One Piece Manga ID:   <OP_ID>
- Vagabond Manga ID:    <VAGABOND_ID>
EOF
```

- [ ] **Step 6: Commit (solo il discovery doc)**

```bash
git add docs/suwayomi-discovery.md
git commit -m "docs(suwayomi): registra IDs scoperti per source MangaWorld + featured hero"
```

---

### Task 2: Install graphql-request + .env scaffold

**Files:**
- Modify: `package.json`, `package-lock.json`
- Create: `.env.example`
- Modify: `.gitignore`

- [ ] **Step 1: Installa graphql-request**

```bash
npm install graphql-request graphql
```

`graphql-request` è il client GraphQL che useremo (~5KB). `graphql` è la peer dep necessaria per i template literals `gql`.

- [ ] **Step 2: Verifica installazione**

```bash
npm ls graphql-request --depth=0
```

Atteso: `graphql-request@7.x.x`. Se la versione differisce significativamente, va bene comunque (l'API base `request()` è stabile da v5).

- [ ] **Step 3: Crea `.env.example`**

```bash
cat > .env.example <<'EOF'
# URL del server Suwayomi locale (Docker container).
# In produzione (es. Yomi servito da un dominio diverso) andrebbe configurato
# di conseguenza, ma il caso d'uso v1 è solo "Yomi e Suwayomi sullo stesso Mac".
VITE_SUWAYOMI_URL=http://localhost:4567
EOF
```

- [ ] **Step 4: Aggiorna `.gitignore`**

```bash
grep -q '^\.env\.local$' .gitignore || echo ".env.local" >> .gitignore
grep -q '^\.env$' .gitignore || echo ".env" >> .gitignore
```

Atteso: `.gitignore` contiene `.env.local` e `.env` (le envvars di sviluppo non vanno committate).

- [ ] **Step 5: Verifica build pulita**

```bash
npx tsc --noEmit
npm run build
```
Atteso: zero errori (graphql-request non è ancora usato da nessun file, l'aggiunta è solo a livello di package).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: aggiunge graphql-request + .env.example per Suwayomi

- graphql-request@7 e graphql come peer dep installati
- .env.example documenta VITE_SUWAYOMI_URL=http://localhost:4567
- .gitignore esteso per .env e .env.local
EOF
)"
```

---

### Task 3: Update `src/lib/constants.ts`

**Files:**
- Modify: `src/lib/constants.ts`

Sostituisce le costanti MangaDex con quelle Suwayomi. Lasciamo invariate le costanti generiche (debounce ms) che restano valide.

- [ ] **Step 1: Riscrivi `src/lib/constants.ts`**

Apri `src/lib/constants.ts` e sostituisci il contenuto con (sostituisci `<MW_SOURCE_ID>` con il valore di Task 1 Step 2 — è una stringa, mantieni le virgolette):

```ts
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
export const MANGAWORLD_SOURCE_ID: string = '<MW_SOURCE_ID>';

// === UI / behavior ===
export const SEARCH_DEBOUNCE_MS = 300;
export const PROGRESS_DEBOUNCE_MS = 800;
```

- [ ] **Step 2: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | head -20
```

Atteso: errori — i file che importavano `MANGADEX_API`, `MANGADEX_UPLOADS`, `COVER_SIZES`, `CONTENT_RATINGS` dal vecchio constants.ts ora non trovano più questi simboli. **NON sistemare ancora gli errori** — verranno risolti man mano che cancelliamo/modifichiamo i consumer in Phase D-F. Per il momento accettiamo che il progetto NON compili.

Annota il numero di errori (`npx tsc --noEmit 2>&1 | grep -c "error TS"`) per riferimento. Atteso: ~5-15 errori, tutti relativi a import non risolti dal vecchio constants.

- [ ] **Step 3: Commit**

```bash
git add src/lib/constants.ts
git commit -m "$(cat <<'EOF'
refactor(constants): sostituisce MANGADEX_* con SUWAYOMI_*

- Rimosse: MANGADEX_API, MANGADEX_UPLOADS, COVER_SIZES, CONTENT_RATINGS
- Aggiunte: SUWAYOMI_BASE_URL (da env), SUWAYOMI_GRAPHQL_ENDPOINT,
  MANGAWORLD_SOURCE_ID (hardcoded da Task 1 discovery)
- Conservate: SEARCH_DEBOUNCE_MS, PROGRESS_DEBOUNCE_MS

NOTA: il progetto NON compila dopo questo commit (~10 errori TS in
services/mangadex/* e CoverImage.tsx). Verranno risolti nei task
successivi sostituendo il data layer.
EOF
)"
```

---

## Phase B — Domain types + store migration (Tasks 4-5)

### Task 4: Update `src/types/manga.ts`

**Files:**
- Modify: `src/types/manga.ts`

Adatta i tipi di dominio alla forma Suwayomi. Le route `:id` ora rappresentano numeri ma in URL restano stringhe (parsate via helper).

- [ ] **Step 1: Sostituisci `src/types/manga.ts` con la nuova versione**

```ts
// src/types/manga.ts — domain model (Suwayomi backend)
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled' | 'unknown';
export type ContentRating = 'safe' | 'suggestive' | 'erotica';
export type ReadingDirection = 'rtl' | 'ltr';

export interface Manga {
  id: number;                // Suwayomi internal ID (numerico)
  sourceId: string;          // Suwayomi source ID (per future multi-source)
  realUrl: string | null;    // URL originale su mangaworld (se serve "open in browser")
  title: string;             // it se presente, altrimenti EN
  jp: string;                // titolo originale ja (vuoto se non disponibile da extension)
  altTitles: string[];
  author: string;
  artist: string;
  year: number | null;
  status: MangaStatus;
  contentRating: ContentRating;
  genres: string[];
  syn: string;
  thumbnailUrl: string | null;  // URL completo (Suwayomi proxy o CDN MangaWorld)
}

export interface Chapter {
  id: number;                // Suwayomi internal chapter ID
  mangaId: number;
  number: string;            // "142", "12.5", "Oneshot"
  title: string | null;
  volume: string | null;
  publishAt: string;         // ISO da Suwayomi `uploadDate`
  pages: number | null;
  language: 'it';
  sourceOrder: number;       // 0-based indice del cap nel source — necessario per costruire URL pagine
}

export interface ChapterPages {
  chapterId: number;
  urls: string[];            // array completo di URL già pronti (proxy Suwayomi)
  count: number;
}
```

**Differenze chiave rispetto a v1**:
- `id` da `string` (UUID) a `number`
- `coverFile` rimosso → sostituito da `thumbnailUrl` (URL completo)
- `originalLanguage` rimosso (non disponibile da Suwayomi)
- `ratingScore`, `followedCount` rimossi (non disponibili)
- `sourceId`, `realUrl` aggiunti
- `Chapter.sourceOrder` aggiunto (necessario per URL pagine)
- `ChapterPages` semplificato: `urls: string[]` invece di `baseUrl + hash + files`
- `MangaStatus` esteso con `'unknown'` (Suwayomi può ritornarlo)

- [ ] **Step 2: Verifica errori tsc**

```bash
npx tsc --noEmit 2>&1 | grep -c "error TS"
```

Atteso: numero AUMENTA (aggiunge errori in tutti i file che usavano i vecchi campi `coverFile`, `originalLanguage`, `ratingScore`, ecc.). Verranno tutti risolti nei task successivi. Annota il count.

- [ ] **Step 3: Commit**

```bash
git add src/types/manga.ts
git commit -m "$(cat <<'EOF'
refactor(types): aggiorna domain model per Suwayomi backend

Manga:
- id: string (UUID) → number (Suwayomi internal)
- coverFile → thumbnailUrl (URL completo)
- originalLanguage rimosso (Suwayomi non lo espone)
- ratingScore, followedCount rimossi (non disponibili)
- sourceId, realUrl aggiunti

Chapter:
- id, mangaId: string → number
- sourceOrder: number aggiunto (necessario per URL pagine reader)

ChapterPages: semplificato, urls: string[] precostruiti

MangaStatus: aggiunto 'unknown'

NOTA: errori tsc residui — verranno risolti aggiornando i consumer
nei task successivi.
EOF
)"
```

---

### Task 5: Bump `libraryStore` version 1 → 2 con migrate

**Files:**
- Modify: `src/store/libraryStore.ts`
- Modify: `src/store/__tests__/libraryStore.test.ts`

Gli UUID MangaDex già salvati in `localStorage['yomi:library']` non risolvono più nulla con Suwayomi (gli IDs ora sono numerici). Per evitare libreria stale, bump della version Zustand persist con `migrate` che azzera lo stato.

- [ ] **Step 1: Modifica `src/store/libraryStore.ts`**

Apri il file, sostituisci la chiamata `persist(...)` aggiungendo `version: 2` e una `migrate` function:

```ts
// src/store/libraryStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface ProgressEntry {
  lastChapterId: string;     // UUID MangaDex / Numerico-as-string Suwayomi: stringa per uniformità
  lastPage: number;
  updatedAt: string;         // ISO
}

interface LibraryState {
  savedIds: string[];        // ID manga (Suwayomi number serializzato come string per uniformità con localStorage)
  progress: Record<string, ProgressEntry>;

  add: (id: string) => void;
  remove: (id: string) => void;
  toggle: (id: string) => void;
  isInLibrary: (id: string) => boolean;
  setProgress: (mangaId: string, chapterId: string, page: number) => void;
  getProgress: (mangaId: string) => ProgressEntry | null;
  clearProgress: (mangaId: string) => void;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set, get) => ({
      savedIds: [],
      progress: {},

      add: (id) =>
        set((s) =>
          s.savedIds.includes(id) ? s : { savedIds: [...s.savedIds, id] },
        ),
      remove: (id) =>
        set((s) => ({ savedIds: s.savedIds.filter((x) => x !== id) })),
      toggle: (id) =>
        set((s) =>
          s.savedIds.includes(id)
            ? { savedIds: s.savedIds.filter((x) => x !== id) }
            : { savedIds: [...s.savedIds, id] },
        ),
      isInLibrary: (id) => get().savedIds.includes(id),

      setProgress: (mangaId, chapterId, page) =>
        set((s) => ({
          progress: {
            ...s.progress,
            [mangaId]: { lastChapterId: chapterId, lastPage: page, updatedAt: new Date().toISOString() },
          },
        })),
      getProgress: (mangaId) => get().progress[mangaId] ?? null,
      clearProgress: (mangaId) =>
        set((s) => {
          const next = { ...s.progress };
          delete next[mangaId];
          return { progress: next };
        }),
    }),
    {
      name: 'yomi:library',
      version: 2,
      // Migration: gli UUID MangaDex salvati in v1 non sono più validi con
      // Suwayomi (nuovi IDs numerici). Azzeriamo la libreria al primo avvio
      // post-migrazione. L'utente ricomincia (un'app personale, accettabile).
      migrate: (_persistedState: unknown, fromVersion: number) => {
        if (fromVersion < 2) {
          return { savedIds: [], progress: {} } as Partial<LibraryState>;
        }
        return _persistedState as Partial<LibraryState>;
      },
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
```

Le modifiche chiave:
- Tipo `savedIds` resta `string[]` (gli ID Suwayomi numerici verranno serializzati a string per uniformità con il pattern di chiavi di `progress`)
- Aggiunto `version: 2`
- Aggiunto `migrate(_, fromVersion)` che azzera lo store quando proviene da v1

- [ ] **Step 2: Aggiungi test sulla migrate**

Apri `src/store/__tests__/libraryStore.test.ts`, aggiungi alla fine:

```ts
describe('libraryStore migration v1 → v2', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('azzera lo stato quando trova v1 persistito (UUID MangaDex)', () => {
    // Simula uno stato v1 lasciato dal vecchio Yomi
    localStorage.setItem('yomi:library', JSON.stringify({
      state: {
        savedIds: ['d1c0d3f9-f359-467c-8474-0b2ea8e06f3d'],
        progress: { 'old-uuid': { lastChapterId: 'cuid', lastPage: 5, updatedAt: '2024-01-01T00:00:00Z' } },
      },
      version: 1,
    }));

    // Forza re-hydration: import dinamico per re-eseguire create()
    return import('../libraryStore').then(() => {
      // Dopo migrate, lo stato deve essere vuoto
      const raw = localStorage.getItem('yomi:library');
      expect(raw).not.toBeNull();
      const parsed = JSON.parse(raw!);
      expect(parsed.version).toBe(2);
      // savedIds e progress: azzerati o assenti dopo migrate
      const savedIds = parsed.state?.savedIds ?? [];
      const progress = parsed.state?.progress ?? {};
      expect(savedIds).toEqual([]);
      expect(Object.keys(progress)).toEqual([]);
    });
  });
});
```

> **Nota implementativa**: il test sopra richiede che il modulo libraryStore venga (ri)caricato dopo aver settato `localStorage`. Vitest non re-importa di default. Se il test fallisce con il behavior corretto già attivo (perché lo store è già stato istanziato con un altro stato in test precedenti), accetta una semplificazione: usa direttamente `useLibraryStore.persist.rehydrate()` se esposto, o testa solo la `migrate` function isolatamente:

```ts
// Alternativa più semplice e robusta: testa la migrate function in isolamento
it('migrate function azzera quando fromVersion < 2', () => {
  // Riceviamo l'options object passato a persist e ne estraiamo migrate.
  // Workaround: ricostruiamo localmente la stessa logica in un helper esportato
  // se necessario; oppure testiamo l'effetto end-to-end.
  // ...
});
```

Per **semplicità e robustezza**, sostituiamo il test E2E sopra con un'estrazione della migrate function come helper esportato. Modifica `src/store/libraryStore.ts` aggiungendo PRIMA della chiamata a `persist`:

```ts
/** Esportata per essere testabile in isolamento. */
export function migrateLibraryV1toV2(
  _persistedState: unknown,
  fromVersion: number,
): Partial<LibraryState> {
  if (fromVersion < 2) {
    return { savedIds: [], progress: {} };
  }
  return _persistedState as Partial<LibraryState>;
}
```

E nel `persist({ ..., migrate: migrateLibraryV1toV2 })` referenzia l'helper.

Poi il test diventa:

```ts
import { migrateLibraryV1toV2 } from '../libraryStore';

describe('migrateLibraryV1toV2', () => {
  it('azzera lo stato quando fromVersion < 2', () => {
    const old = { savedIds: ['uuid'], progress: { x: { lastChapterId: 'c', lastPage: 1, updatedAt: 'now' } } };
    expect(migrateLibraryV1toV2(old, 1)).toEqual({ savedIds: [], progress: {} });
  });
  it('preserva lo stato quando fromVersion >= 2', () => {
    const current = { savedIds: ['1'], progress: {} };
    expect(migrateLibraryV1toV2(current, 2)).toBe(current);
  });
});
```

Usa quest'ultima forma (semplice, deterministica, niente magia di re-hydration).

- [ ] **Step 3: Run tests**

```bash
npx vitest run src/store/__tests__/libraryStore.test.ts
```

Atteso: tutti i test passano (8 originali + 2 nuovi sulla migrate).

- [ ] **Step 4: Verifica live (opzionale)**

```bash
npm run dev
```

Apri Safari → `http://localhost:5173`. Apri DevTools → Application → Local Storage. Trova `yomi:library`:
- Se libreria popolata da run precedenti, vedrai `"version": 2` e `savedIds: []` (è stata migrata)
- Se libreria vuota da prima, niente di nuovo

Chiudi `npm run dev`.

- [ ] **Step 5: Commit**

```bash
git add src/store/libraryStore.ts src/store/__tests__/libraryStore.test.ts
git commit -m "$(cat <<'EOF'
feat(store): bump libraryStore version 1 → 2 con migrate function

Gli UUID MangaDex salvati in v1 non risolvono più con Suwayomi (IDs
ora numerici). migrateLibraryV1toV2 azzera savedIds e progress quando
fromVersion < 2. Pattern Zustand standard.

Esportata helper per testabilità isolata: 2 test nuovi che coprono
fromVersion=1 (azzera) e fromVersion=2 (preserva).
EOF
)"
```

---

## Phase C — Suwayomi services (Tasks 6-11)

### Task 6: Foundation files (`types.ts`, `queries.ts`, `client.ts`)

**Files:**
- Create: `src/services/suwayomi/types.ts`
- Create: `src/services/suwayomi/queries.ts`
- Create: `src/services/suwayomi/client.ts`

I tipi delle response GraphQL Suwayomi, le query/mutation, il wrapper di trasporto. Tutti file "foundation" senza logica business.

> **Nota sulle query GraphQL**: lo schema Suwayomi può variare leggermente fra versioni del server. Le query qui sotto sono "best-effort" basate sullo schema documentato. Se il subagent in fase di esecuzione vede errori GraphQL ("Cannot query field X..."), introspecta lo schema con:
>
> ```bash
> curl -s 'http://localhost:4567/api/graphql' -H 'Content-Type: application/json' \
>   -d '{"query":"{ __schema { queryType { fields { name args { name type { name } } } } } }"}' \
>   | python3 -m json.tool | head -100
> ```
>
> ed adatta i nomi dei field. La struttura delle query (variabili, mutation per fetch lazy, ecc.) resta valida.

- [ ] **Step 1: `src/services/suwayomi/types.ts`**

```ts
// src/services/suwayomi/types.ts — shape delle risposte GraphQL Suwayomi (subset usato)

export interface SuwSource {
  id: string;          // long string hash
  name: string;
  lang: string;
  iconUrl?: string;
}

export interface SuwSourceList {
  nodes: SuwSource[];
}

export interface SuwManga {
  id: number;
  sourceId: string;
  title: string;
  thumbnailUrl: string | null;
  realUrl: string | null;
  description: string | null;
  genre: string[];      // array di stringhe
  author: string | null;
  artist: string | null;
  status: string | null;     // "ONGOING" | "COMPLETED" | "HIATUS" | "CANCELLED" | "UNKNOWN"
  inLibrary?: boolean;
  initialized?: boolean;     // true se i dati sono stati popolati dal source
}

export interface SuwMangaList {
  mangas: SuwManga[];
  hasNextPage: boolean;
}

export interface SuwChapter {
  id: number;
  mangaId: number;
  name: string | null;        // titolo del capitolo (es. "Il vento del Kyushu")
  chapterNumber: number;      // 142 o 12.5 (può essere float)
  sourceOrder: number;        // 0-based, posizione nel source
  uploadDate: string;         // numerico string ms epoch da Suwayomi (vedi mapping)
  pageCount: number;
  isRead: boolean;
}

export interface SuwChapterNode {
  nodes: SuwChapter[];
}

export interface SuwFetchPagesPayload {
  pages: string[];        // array di URL completi servite da Suwayomi
}

export interface SuwGqlResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}
```

- [ ] **Step 2: `src/services/suwayomi/queries.ts`**

```ts
// src/services/suwayomi/queries.ts — GraphQL operations per Suwayomi

// Browse delle 3 modalità POPULAR / LATEST / SEARCH per un source.
export const FETCH_SOURCE_MANGA = /* GraphQL */ `
  query FetchSourceManga(
    $source: LongString!
    $type: FetchSourceMangaType!
    $page: Int!
    $query: String
  ) {
    fetchSourceManga(
      input: { source: $source, type: $type, page: $page, query: $query }
    ) {
      mangas {
        id
        sourceId
        title
        thumbnailUrl
        realUrl
        description
        genre
        author
        artist
        status
        initialized
      }
      hasNextPage
    }
  }
`;

// Single manga (può ritornare shape parziale se non ancora "fetchato" da source).
export const GET_MANGA = /* GraphQL */ `
  query GetManga($id: Int!) {
    manga(id: $id) {
      id
      sourceId
      title
      thumbnailUrl
      realUrl
      description
      genre
      author
      artist
      status
      inLibrary
      initialized
    }
  }
`;

// Forza un fetch dal source (popola DB Suwayomi). Da chiamare quando GET_MANGA
// ritorna `initialized: false` o campi vuoti.
export const FETCH_MANGA = /* GraphQL */ `
  mutation FetchManga($id: Int!) {
    fetchManga(input: { id: $id }) {
      manga {
        id
        sourceId
        title
        thumbnailUrl
        realUrl
        description
        genre
        author
        artist
        status
      }
    }
  }
`;

// Lista capitoli (cached, può essere vuota se mai popolata).
export const GET_CHAPTERS = /* GraphQL */ `
  query GetChapters($mangaId: Int!) {
    chapters(
      condition: { mangaId: $mangaId }
      orderBy: SOURCE_ORDER
      orderByType: ASC
    ) {
      nodes {
        id
        mangaId
        name
        chapterNumber
        sourceOrder
        uploadDate
        pageCount
        isRead
      }
    }
  }
`;

// Forza fetch dei capitoli dal source.
export const FETCH_CHAPTERS = /* GraphQL */ `
  mutation FetchChapters($mangaId: Int!) {
    fetchChapters(input: { mangaId: $mangaId }) {
      chapters {
        id
        mangaId
        name
        chapterNumber
        sourceOrder
        uploadDate
        pageCount
        isRead
      }
    }
  }
`;

// Restituisce la lista URL delle pagine per un capitolo (forza scrape se non
// ancora cacheato). È sempre richiamata via mutation perché il primo download
// può richiedere tempo.
export const FETCH_CHAPTER_PAGES = /* GraphQL */ `
  mutation FetchChapterPages($chapterId: Int!) {
    fetchChapterPages(input: { chapterId: $chapterId }) {
      pages
    }
  }
`;
```

- [ ] **Step 3: `src/services/suwayomi/client.ts`**

```ts
// src/services/suwayomi/client.ts — wrapper graphql-request + error class
import { GraphQLClient } from 'graphql-request';
import { SUWAYOMI_GRAPHQL_ENDPOINT } from '@/lib/constants';

export class SuwayomiError extends Error {
  status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.status = status;
    this.name = 'SuwayomiError';
  }
}

const gqlClient = new GraphQLClient(SUWAYOMI_GRAPHQL_ENDPOINT, {
  // Suwayomi locale non richiede credenziali. Lasciamo headers vuoti.
});

/**
 * Esegue una query/mutation GraphQL contro Suwayomi.
 * Wrappa gli errori in SuwayomiError per uniformità con il rest del codice.
 */
export async function suwRequest<T>(
  document: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  try {
    return await gqlClient.request<T>(document, variables);
  } catch (err) {
    const e = err as { response?: { status?: number }; message?: string };
    throw new SuwayomiError(
      e.message ?? 'Suwayomi request failed',
      e.response?.status,
    );
  }
}
```

- [ ] **Step 4: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep -A1 "src/services/suwayomi" | head -20
```

Atteso: nessun errore nei 3 nuovi file. Eventuali errori altrove (`src/services/mangadex/*`, `CoverImage.tsx`, hooks) sono attesi e li sistemiamo dopo.

- [ ] **Step 5: Commit**

```bash
git add src/services/suwayomi/
git commit -m "$(cat <<'EOF'
feat(suwayomi): aggiunge foundation (types, queries, client)

- types.ts: shape Suwayomi GraphQL responses (SuwSource, SuwManga,
  SuwChapter, SuwFetchPagesPayload)
- queries.ts: 6 GraphQL operations (FETCH_SOURCE_MANGA query +
  GET_MANGA/GET_CHAPTERS query + FETCH_MANGA/FETCH_CHAPTERS/
  FETCH_CHAPTER_PAGES mutations)
- client.ts: graphql-request wrapper con SuwayomiError class

Le query sono best-effort secondo schema Suwayomi documentato. Eventuali
deviazioni saranno corrette in fase di test live (Task 9-10).
EOF
)"
```

---

### Task 7: `image-url.ts` con test

**Files:**
- Create: `src/services/suwayomi/image-url.ts`
- Create: `src/services/suwayomi/__tests__/image-url.test.ts`

Funzioni pure per costruire le URL delle immagini (thumbnail + pagine reader). TDD-friendly.

- [ ] **Step 1: `src/services/suwayomi/image-url.ts`**

```ts
// src/services/suwayomi/image-url.ts — URL builders per immagini Suwayomi
import { SUWAYOMI_BASE_URL } from '@/lib/constants';

/**
 * URL di una pagina del reader, servita via proxy Suwayomi.
 * Il container internamente: scarica da mangaworld al primo accesso, cacha
 * localmente, serve subito a richieste successive.
 *
 * @param mangaId      ID Suwayomi del manga
 * @param sourceOrder  Indice 0-based del capitolo nella lista del source
 * @param pageNum      Indice 0-based della pagina (0..pageCount-1)
 */
export function buildPageUrl(mangaId: number, sourceOrder: number, pageNum: number): string {
  return `${SUWAYOMI_BASE_URL}/api/v1/manga/${mangaId}/chapter/${sourceOrder}/page/${pageNum}`;
}

/**
 * URL della thumbnail (cover) di un manga, via proxy Suwayomi.
 * Usato come fallback se `manga.thumbnailUrl` (full URL CDN) non è disponibile.
 */
export function buildThumbnailProxyUrl(mangaId: number): string {
  return `${SUWAYOMI_BASE_URL}/api/v1/manga/${mangaId}/thumbnail`;
}

/**
 * Restituisce un URL utilizzabile per la cover di un manga.
 * Suwayomi popola `thumbnailUrl` con un URL CDN diretto (mangaworld) quando
 * disponibile; in alcuni casi è null o la richiesta fallirebbe per CORS, e in
 * quel caso fallback al proxy server-side.
 */
export function resolveThumbnailUrl(mangaId: number, thumbnailUrl: string | null): string {
  return thumbnailUrl ?? buildThumbnailProxyUrl(mangaId);
}
```

- [ ] **Step 2: `src/services/suwayomi/__tests__/image-url.test.ts`**

```ts
// src/services/suwayomi/__tests__/image-url.test.ts
import { describe, it, expect } from 'vitest';
import { buildPageUrl, buildThumbnailProxyUrl, resolveThumbnailUrl } from '../image-url';

describe('buildPageUrl', () => {
  it('costruisce URL pagina con tutti i segmenti', () => {
    expect(buildPageUrl(123, 5, 0)).toBe(
      'http://localhost:4567/api/v1/manga/123/chapter/5/page/0',
    );
  });
  it('numera correttamente l\'ultima pagina', () => {
    expect(buildPageUrl(99, 0, 23)).toBe(
      'http://localhost:4567/api/v1/manga/99/chapter/0/page/23',
    );
  });
});

describe('buildThumbnailProxyUrl', () => {
  it('costruisce URL thumbnail via proxy', () => {
    expect(buildThumbnailProxyUrl(42)).toBe(
      'http://localhost:4567/api/v1/manga/42/thumbnail',
    );
  });
});

describe('resolveThumbnailUrl', () => {
  it('preferisce thumbnailUrl diretto se presente', () => {
    expect(resolveThumbnailUrl(7, 'https://cdn.example.com/cover.jpg'))
      .toBe('https://cdn.example.com/cover.jpg');
  });
  it('fallback al proxy se thumbnailUrl è null', () => {
    expect(resolveThumbnailUrl(7, null)).toBe(
      'http://localhost:4567/api/v1/manga/7/thumbnail',
    );
  });
});
```

- [ ] **Step 3: Run test**

```bash
npx vitest run src/services/suwayomi/__tests__/image-url.test.ts
```

Atteso: 5 test passano.

- [ ] **Step 4: Commit**

```bash
git add src/services/suwayomi/image-url.ts src/services/suwayomi/__tests__/image-url.test.ts
git commit -m "feat(suwayomi): aggiunge URL builders per pagine + thumbnail proxy con test"
```

---

### Task 8: `mappers.ts` con test

**Files:**
- Create: `src/services/suwayomi/mappers.ts`
- Create: `src/services/suwayomi/__tests__/mappers.test.ts`

Mapping da shape GraphQL Suwayomi a domain types Yomi.

- [ ] **Step 1: `src/services/suwayomi/mappers.ts`**

```ts
// src/services/suwayomi/mappers.ts — Suwayomi GraphQL → domain types
import type {
  Manga,
  Chapter,
  ChapterPages,
  MangaStatus,
  ContentRating,
} from '@/types/manga';
import type { SuwManga, SuwChapter } from './types';
import { resolveThumbnailUrl } from './image-url';

/** Normalizza lo status string Suwayomi al MangaStatus domain. */
export function mapStatus(s: string | null | undefined): MangaStatus {
  switch ((s ?? '').toUpperCase()) {
    case 'ONGOING':
    case 'PUBLISHING':
      return 'ongoing';
    case 'COMPLETED':
      return 'completed';
    case 'HIATUS':
    case 'ON_HIATUS':
      return 'hiatus';
    case 'CANCELLED':
    case 'CANCELED':
      return 'cancelled';
    default:
      return 'unknown';
  }
}

/**
 * Estrae il primo titolo "japanese-looking" da un array di altTitles.
 * Suwayomi non espone direttamente il titolo originale ja, quindi facciamo
 * un best-effort detection cercando caratteri kana/kanji.
 */
const JP_REGEX = /[぀-ゟ゠-ヿ一-鿿]/;
export function detectJpTitle(title: string, altTitles: string[]): string {
  if (JP_REGEX.test(title)) return title;
  for (const t of altTitles) {
    if (JP_REGEX.test(t)) return t;
  }
  return '';
}

export function mapManga(api: SuwManga): Manga {
  return {
    id: api.id,
    sourceId: api.sourceId,
    realUrl: api.realUrl ?? null,
    title: api.title,
    jp: detectJpTitle(api.title, []),  // altTitles non esposto da Suwayomi schema base
    altTitles: [],
    author: api.author ?? 'Sconosciuto',
    artist: api.artist ?? '',
    year: null,                  // Suwayomi non lo espone
    status: mapStatus(api.status),
    contentRating: 'safe' as ContentRating,  // Suwayomi non lo espone, default safe
    genres: api.genre ?? [],
    syn: api.description ?? '',
    thumbnailUrl: api.thumbnailUrl
      ? resolveThumbnailUrl(api.id, api.thumbnailUrl)
      : resolveThumbnailUrl(api.id, null),
  };
}

export function mapChapter(api: SuwChapter): Chapter {
  return {
    id: api.id,
    mangaId: api.mangaId,
    number: String(api.chapterNumber ?? 'Oneshot'),
    title: api.name && api.name.trim().length > 0 ? api.name : null,
    volume: null,                // Suwayomi schema base non lo espone su Chapter
    publishAt: parseUploadDate(api.uploadDate),
    pages: api.pageCount > 0 ? api.pageCount : null,
    language: 'it',
    sourceOrder: api.sourceOrder,
  };
}

/**
 * Suwayomi ritorna uploadDate come stringa di millisecondi epoch (es. "1701234567890")
 * o talvolta come ISO. Normalizziamo a ISO.
 */
export function parseUploadDate(raw: string): string {
  if (!raw) return new Date(0).toISOString();
  // Numero?
  const asNum = Number(raw);
  if (Number.isFinite(asNum) && asNum > 0) {
    return new Date(asNum).toISOString();
  }
  // Già ISO o RFC?
  const d = new Date(raw);
  if (!isNaN(d.getTime())) return d.toISOString();
  return new Date(0).toISOString();
}

export function mapChapterPages(chapterId: number, pages: string[]): ChapterPages {
  return {
    chapterId,
    urls: pages,
    count: pages.length,
  };
}
```

- [ ] **Step 2: `src/services/suwayomi/__tests__/mappers.test.ts`**

```ts
// src/services/suwayomi/__tests__/mappers.test.ts
import { describe, it, expect } from 'vitest';
import {
  mapStatus,
  detectJpTitle,
  mapManga,
  mapChapter,
  mapChapterPages,
  parseUploadDate,
} from '../mappers';
import type { SuwManga, SuwChapter } from '../types';

describe('mapStatus', () => {
  it('ONGOING → ongoing', () => expect(mapStatus('ONGOING')).toBe('ongoing'));
  it('PUBLISHING → ongoing (alias)', () => expect(mapStatus('PUBLISHING')).toBe('ongoing'));
  it('COMPLETED → completed', () => expect(mapStatus('COMPLETED')).toBe('completed'));
  it('HIATUS → hiatus', () => expect(mapStatus('HIATUS')).toBe('hiatus'));
  it('ON_HIATUS → hiatus (alias)', () => expect(mapStatus('ON_HIATUS')).toBe('hiatus'));
  it('CANCELLED → cancelled', () => expect(mapStatus('CANCELLED')).toBe('cancelled'));
  it('null → unknown', () => expect(mapStatus(null)).toBe('unknown'));
  it('foo → unknown', () => expect(mapStatus('foo')).toBe('unknown'));
});

describe('detectJpTitle', () => {
  it('riconosce titolo con kanji', () => {
    expect(detectJpTitle('ナルト', [])).toBe('ナルト');
  });
  it('cerca in altTitles se main è solo latino', () => {
    expect(detectJpTitle('Naruto', ['ナルト'])).toBe('ナルト');
  });
  it('vuoto se nessun JP rilevato', () => {
    expect(detectJpTitle('Naruto', ['Naruto Shippuden'])).toBe('');
  });
});

describe('parseUploadDate', () => {
  it('converte ms epoch string a ISO', () => {
    const iso = parseUploadDate('1701234567890');
    expect(iso).toBe(new Date(1701234567890).toISOString());
  });
  it('passa attraverso ISO valido', () => {
    expect(parseUploadDate('2024-01-01T00:00:00Z')).toBe('2024-01-01T00:00:00.000Z');
  });
  it('default a epoch 0 se input vuoto', () => {
    expect(parseUploadDate('')).toBe(new Date(0).toISOString());
  });
});

describe('mapManga', () => {
  const sample: SuwManga = {
    id: 42,
    sourceId: '1998944621',
    title: 'Naruto',
    thumbnailUrl: 'https://cdn.mangaworld.example/naruto.jpg',
    realUrl: 'https://www.mangaworld.mx/manga/naruto',
    description: 'Storia di un ninja',
    genre: ['Action', 'Adventure'],
    author: 'Masashi Kishimoto',
    artist: 'Masashi Kishimoto',
    status: 'COMPLETED',
    initialized: true,
  };

  it('mappa i campi base', () => {
    const m = mapManga(sample);
    expect(m.id).toBe(42);
    expect(m.title).toBe('Naruto');
    expect(m.author).toBe('Masashi Kishimoto');
    expect(m.status).toBe('completed');
    expect(m.genres).toEqual(['Action', 'Adventure']);
  });
  it('preferisce thumbnailUrl diretto', () => {
    expect(mapManga(sample).thumbnailUrl).toBe('https://cdn.mangaworld.example/naruto.jpg');
  });
  it('fallback al proxy se thumbnailUrl manca', () => {
    const noCover = { ...sample, thumbnailUrl: null };
    expect(mapManga(noCover).thumbnailUrl).toBe(
      'http://localhost:4567/api/v1/manga/42/thumbnail',
    );
  });
  it('autore mancante → "Sconosciuto"', () => {
    const noAuthor = { ...sample, author: null };
    expect(mapManga(noAuthor).author).toBe('Sconosciuto');
  });
  it('description vuota → stringa vuota', () => {
    const noDesc = { ...sample, description: null };
    expect(mapManga(noDesc).syn).toBe('');
  });
});

describe('mapChapter', () => {
  it('mappa numero, title, sourceOrder, publishAt', () => {
    const c: SuwChapter = {
      id: 1001,
      mangaId: 42,
      name: 'Il vento del Kyushu',
      chapterNumber: 142,
      sourceOrder: 141,
      uploadDate: '1701234567890',
      pageCount: 24,
      isRead: false,
    };
    const out = mapChapter(c);
    expect(out.id).toBe(1001);
    expect(out.mangaId).toBe(42);
    expect(out.number).toBe('142');
    expect(out.title).toBe('Il vento del Kyushu');
    expect(out.sourceOrder).toBe(141);
    expect(out.pages).toBe(24);
    expect(out.publishAt).toBe(new Date(1701234567890).toISOString());
  });
  it('chapterNumber decimale → "12.5"', () => {
    const c: SuwChapter = {
      id: 2, mangaId: 1, name: null, chapterNumber: 12.5, sourceOrder: 11,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).number).toBe('12.5');
  });
  it('name vuoto → title null', () => {
    const c: SuwChapter = {
      id: 3, mangaId: 1, name: '   ', chapterNumber: 1, sourceOrder: 0,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).title).toBeNull();
  });
  it('pageCount 0 → pages null', () => {
    const c: SuwChapter = {
      id: 4, mangaId: 1, name: null, chapterNumber: 1, sourceOrder: 0,
      uploadDate: '0', pageCount: 0, isRead: false,
    };
    expect(mapChapter(c).pages).toBeNull();
  });
});

describe('mapChapterPages', () => {
  it('costruisce ChapterPages dall\'array URLs', () => {
    const out = mapChapterPages(123, [
      'http://localhost:4567/api/v1/manga/42/chapter/0/page/0',
      'http://localhost:4567/api/v1/manga/42/chapter/0/page/1',
    ]);
    expect(out.chapterId).toBe(123);
    expect(out.count).toBe(2);
    expect(out.urls.length).toBe(2);
  });
  it('count 0 se array vuoto', () => {
    expect(mapChapterPages(1, []).count).toBe(0);
  });
});
```

- [ ] **Step 3: Run tests + tsc**

```bash
npx vitest run src/services/suwayomi/__tests__/mappers.test.ts
npx tsc --noEmit 2>&1 | grep -A1 "src/services/suwayomi/mappers" | head -10
```

Atteso: ~22 test verdi sui mappers; nessun errore tsc nei mapper files.

- [ ] **Step 4: Commit**

```bash
git add src/services/suwayomi/mappers.ts src/services/suwayomi/__tests__/mappers.test.ts
git commit -m "$(cat <<'EOF'
feat(suwayomi): aggiunge mapper Suwayomi → domain con test

- mapStatus: normalizza ONGOING/COMPLETED/HIATUS/CANCELLED + alias
- detectJpTitle: regex kana/kanji per estrarre titolo JP da titoli alt
- parseUploadDate: ms epoch string → ISO
- mapManga: thumbnailUrl con fallback proxy, autore default 'Sconosciuto'
- mapChapter: chapterNumber → string '142'/'12.5', sourceOrder preservato
- mapChapterPages: ChapterPages dall'array URLs Suwayomi

22 test Vitest verdi.
EOF
)"
```

---

### Task 9: `manga.ts` service (list, get, search, lazy fetch)

**Files:**
- Create: `src/services/suwayomi/manga.ts`

Funzioni di alto livello che orchestrano client + queries + mappers. Implementa il pattern lazy-fetch: `getManga` prova `GET_MANGA`, se shape vuoto chiama `FETCH_MANGA` mutation, poi rilegge.

- [ ] **Step 1: `src/services/suwayomi/manga.ts`**

```ts
// src/services/suwayomi/manga.ts
import { suwRequest } from './client';
import {
  FETCH_SOURCE_MANGA,
  GET_MANGA,
  FETCH_MANGA,
} from './queries';
import { mapManga } from './mappers';
import { MANGAWORLD_SOURCE_ID } from '@/lib/constants';
import type { Manga } from '@/types/manga';
import type { SuwManga, SuwMangaList } from './types';

type SourceMangaType = 'POPULAR' | 'LATEST' | 'SEARCH';

export interface ListOptions {
  limit?: number;     // mantenuta per compatibilità con vecchio hook signature, non usata da Suwayomi
  offset?: number;    // idem
  title?: string;     // se presente, attiva la modalità SEARCH
  ids?: number[];     // se presente, fa query individuale per ciascun id
  page?: number;      // pagina Suwayomi (1-based), default 1
}

export interface ListResult {
  data: Manga[];
  total: number;       // Suwayomi non lo espone — lo deriviamo da hasNextPage (best-effort)
  limit: number;
  offset: number;
}

async function fetchSource(
  type: SourceMangaType,
  page = 1,
  query?: string,
): Promise<{ mangas: Manga[]; hasNextPage: boolean }> {
  const res = await suwRequest<{ fetchSourceManga: SuwMangaList }>(
    FETCH_SOURCE_MANGA,
    { source: MANGAWORLD_SOURCE_ID, type, page, query: query ?? null },
  );
  return {
    mangas: res.fetchSourceManga.mangas.map(mapManga),
    hasNextPage: res.fetchSourceManga.hasNextPage,
  };
}

/**
 * Lista manga generica. Se `opts.ids` è popolato, fa query individuale per ciascuno.
 * Se `opts.title` è popolato, fa search. Altrimenti default a POPULAR.
 */
export async function listManga(opts: ListOptions = {}): Promise<ListResult> {
  if (opts.ids && opts.ids.length > 0) {
    const mangas = await Promise.all(opts.ids.map((id) => getManga(id).catch(() => null)));
    const data = mangas.filter((m): m is Manga => m !== null);
    return {
      data,
      total: data.length,
      limit: opts.ids.length,
      offset: 0,
    };
  }
  const page = opts.page ?? 1;
  const { mangas, hasNextPage } = opts.title
    ? await fetchSource('SEARCH', page, opts.title)
    : await fetchSource('POPULAR', page);

  return {
    data: mangas,
    // Best-effort: total = page * pageSize se hasNextPage true (numero rotondo per UX),
    // altrimenti len corrente. Non usato in UI dove conta solo data.length.
    total: hasNextPage ? page * 25 + 1 : (page - 1) * 25 + mangas.length,
    limit: mangas.length,
    offset: (page - 1) * 25,
  };
}

/**
 * Single manga. Lazy-fetch: se il manga non è ancora popolato (initialized=false
 * o campi chiave vuoti), forza fetch dal source poi rilegge.
 */
export async function getManga(id: number): Promise<Manga> {
  const first = await suwRequest<{ manga: SuwManga | null }>(GET_MANGA, { id });
  let raw = first.manga;
  if (!raw || !raw.title || raw.initialized === false) {
    const fetched = await suwRequest<{ fetchManga: { manga: SuwManga } }>(FETCH_MANGA, { id });
    raw = fetched.fetchManga.manga;
  }
  if (!raw) {
    throw new Error(`Manga ${id} non trovato in Suwayomi`);
  }
  return mapManga(raw);
}

/**
 * Search per titolo nella source di default (MangaWorld).
 * Ritorna fino a 25 risultati (default Suwayomi page size).
 */
export async function searchManga(query: string, _limit = 10): Promise<Manga[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const { mangas } = await fetchSource('SEARCH', 1, trimmed);
  return mangas.slice(0, _limit);
}

/**
 * Top trending: usa il feed POPULAR del source.
 */
export async function listTrending(limit = 5): Promise<Manga[]> {
  const { mangas } = await fetchSource('POPULAR', 1);
  return mangas.slice(0, limit);
}
```

- [ ] **Step 2: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep "src/services/suwayomi/manga" | head -10
```

Atteso: nessun errore in `manga.ts`. Errori altrove (consumer ancora non aggiornati) sono attesi.

- [ ] **Step 3: Smoke live (Suwayomi running)**

```bash
# Sostituisci <NARUTO_ID> con il valore di Task 1
curl -s 'http://localhost:4567/api/graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"query { manga(id: <NARUTO_ID>) { id title status genre } }"}' \
  | python3 -m json.tool
```

Atteso: JSON con dati di Naruto. Verifica che lo schema GraphQL rispetti i campi che usiamo. Se ci sono discrepanze sui nomi field, aggiorna `queries.ts` di conseguenza prima di committare.

- [ ] **Step 4: Commit**

```bash
git add src/services/suwayomi/manga.ts
git commit -m "$(cat <<'EOF'
feat(suwayomi): aggiunge service layer per manga (list, get, search, trending)

- listManga: per ids[] (parallel get), per title (SEARCH), default POPULAR
- getManga: lazy-fetch pattern — query first, fetchManga mutation se vuoto
- searchManga: search via fetchSourceManga(type: SEARCH)
- listTrending: top N da POPULAR
EOF
)"
```

---

### Task 10: `chapter.ts` service

**Files:**
- Create: `src/services/suwayomi/chapter.ts`

- [ ] **Step 1: `src/services/suwayomi/chapter.ts`**

```ts
// src/services/suwayomi/chapter.ts
import { suwRequest } from './client';
import {
  GET_CHAPTERS,
  FETCH_CHAPTERS,
  FETCH_CHAPTER_PAGES,
  FETCH_SOURCE_MANGA,
} from './queries';
import { mapChapter, mapChapterPages, mapManga } from './mappers';
import { MANGAWORLD_SOURCE_ID } from '@/lib/constants';
import type { Chapter, ChapterPages, Manga } from '@/types/manga';
import type {
  SuwChapter,
  SuwChapterNode,
  SuwFetchPagesPayload,
  SuwMangaList,
} from './types';

export interface ChapterListResult {
  data: Chapter[];
  total: number;
  limit: number;
  offset: number;
}

/**
 * Lista capitoli per un manga. Lazy-fetch: se la query torna 0 capitoli,
 * triggera fetchChapters mutation poi rilegge.
 */
export async function listChapters(
  mangaId: number,
  limit = 1000,
  offset = 0,
): Promise<ChapterListResult> {
  let res = await suwRequest<{ chapters: SuwChapterNode }>(GET_CHAPTERS, { mangaId });
  let nodes = res.chapters.nodes;

  if (nodes.length === 0) {
    // Nessun capitolo cached → forza fetch dal source
    const fetched = await suwRequest<{ fetchChapters: { chapters: SuwChapter[] } }>(
      FETCH_CHAPTERS,
      { mangaId },
    );
    nodes = fetched.fetchChapters.chapters;
  }

  const sliced = nodes.slice(offset, offset + limit);
  return {
    data: sliced.map(mapChapter),
    total: nodes.length,
    limit: sliced.length,
    offset,
  };
}

/**
 * Recupera l'array di URL pagine per un capitolo. Suwayomi internamente
 * scarica le immagini (proxy) e le serve via /api/v1/...; la mutation
 * ritorna la lista già pronta.
 */
export async function getChapterPages(chapterId: number): Promise<ChapterPages> {
  const res = await suwRequest<{ fetchChapterPages: SuwFetchPagesPayload }>(
    FETCH_CHAPTER_PAGES,
    { chapterId },
  );
  return mapChapterPages(chapterId, res.fetchChapterPages.pages);
}

/**
 * "Nuove uscite" globali del source MangaWorld. Yomi prima usava /chapter
 * sortato per publishAt — Suwayomi non ha esattamente questo, quindi
 * approssimiamo con LATEST manga: ritorniamo i top-N con uno
 * "pseudo-chapter" che rappresenta l'ultimo aggiornamento.
 */
export interface NewReleaseEntry { chapter: Chapter; manga: Manga | null }

export async function listNewReleases(limit = 12): Promise<NewReleaseEntry[]> {
  const res = await suwRequest<{ fetchSourceManga: SuwMangaList }>(
    FETCH_SOURCE_MANGA,
    { source: MANGAWORLD_SOURCE_ID, type: 'LATEST', page: 1, query: null },
  );
  return res.fetchSourceManga.mangas.slice(0, limit).map((rawManga) => {
    const manga = mapManga(rawManga);
    // Pseudo-chapter: rappresenta "ultimo aggiornamento" del manga.
    // Riempiamo con valori plausibili; i campi che la UI consuma
    // (number, title, publishAt) ci sono.
    const pseudo: Chapter = {
      id: manga.id * -1, // negativo per non collidere con chapter ID reali
      mangaId: manga.id,
      number: '—',
      title: 'Nuovo capitolo',
      volume: null,
      publishAt: new Date().toISOString(),
      pages: null,
      language: 'it',
      sourceOrder: 0,
    };
    return { chapter: pseudo, manga };
  });
}
```

- [ ] **Step 2: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep "src/services/suwayomi/chapter" | head -10
```

Atteso: nessun errore.

- [ ] **Step 3: Smoke live**

```bash
# Sostituisci <NARUTO_ID> con il valore di Task 1
curl -s 'http://localhost:4567/api/graphql' \
  -H 'Content-Type: application/json' \
  -d '{"query":"query { chapters(condition: { mangaId: <NARUTO_ID> }, orderBy: SOURCE_ORDER, orderByType: ASC) { nodes { id chapterNumber sourceOrder pageCount } } }"}' \
  | python3 -m json.tool | head -30
```

Atteso: lista (può essere vuota se Suwayomi non ha ancora fetchato — in quel caso `listChapters` triggera la mutation).

- [ ] **Step 4: Commit**

```bash
git add src/services/suwayomi/chapter.ts
git commit -m "$(cat <<'EOF'
feat(suwayomi): aggiunge service layer per chapter (list, pages, new releases)

- listChapters: lazy-fetch, query GET_CHAPTERS, fallback a FETCH_CHAPTERS
  mutation se 0 risultati
- getChapterPages: mutation FETCH_CHAPTER_PAGES, ritorna URLs già pronte
- listNewReleases: fetchSourceManga(LATEST) — pseudo-chapter per
  rappresentare "ultimo aggiornamento" (Suwayomi non ha esattamente
  l'equivalente di /chapter sortato globally)
EOF
)"
```

---

### Task 11: `index.ts` barrel

**Files:**
- Create: `src/services/suwayomi/index.ts`

- [ ] **Step 1: `src/services/suwayomi/index.ts`**

```ts
// src/services/suwayomi/index.ts
export * from './manga';
export * from './chapter';
export * from './image-url';
export { SuwayomiError } from './client';
```

- [ ] **Step 2: tsc + commit**

```bash
npx tsc --noEmit 2>&1 | grep "src/services/suwayomi" | head -5
git add src/services/suwayomi/index.ts
git commit -m "feat(suwayomi): aggiunge barrel index"
```

---

## Phase D — Hooks update (Tasks 12-13)

### Task 12: Server-state hooks (useManga / useMangaCatalog / useChapters / useChapterPages / useTrending / useNewReleases / useSearch)

**Files:**
- Modify: `src/hooks/useManga.ts`
- Modify: `src/hooks/useMangaCatalog.ts`
- Modify: `src/hooks/useChapters.ts`
- Modify: `src/hooks/useChapterPages.ts`
- Modify: `src/hooks/useTrending.ts`
- Modify: `src/hooks/useNewReleases.ts`
- Modify: `src/hooks/useSearch.ts`

Tutti gli hook server-state cambiano source: da `@/services/mangadex` a `@/services/suwayomi`. Le firme cambiano: `id: string` → `id: number` dove applica.

- [ ] **Step 1: `src/hooks/useManga.ts`**

```ts
// src/hooks/useManga.ts
import { useQuery } from '@tanstack/react-query';
import { getManga } from '@/services/suwayomi';
import type { Manga } from '@/types/manga';

export function useManga(id: number | undefined) {
  return useQuery<Manga>({
    queryKey: ['manga', id],
    queryFn: () => getManga(id!),
    enabled: typeof id === 'number' && id > 0,
    staleTime: 60 * 60 * 1000,         // 1h
    gcTime: 24 * 60 * 60 * 1000,       // 24h
  });
}
```

- [ ] **Step 2: `src/hooks/useMangaCatalog.ts`**

```ts
// src/hooks/useMangaCatalog.ts
import { useQuery } from '@tanstack/react-query';
import { listManga, type ListOptions, type ListResult } from '@/services/suwayomi';

/**
 * @param enabled — quando false, salta la query (utile per opts.ids vuoti).
 */
export function useMangaCatalog(opts: ListOptions = {}, enabled = true) {
  return useQuery<ListResult>({
    queryKey: ['catalog', opts],
    queryFn: () => listManga(opts),
    enabled,
    staleTime: 30 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
```

- [ ] **Step 3: `src/hooks/useChapters.ts`**

```ts
// src/hooks/useChapters.ts
import { useQuery } from '@tanstack/react-query';
import { listChapters } from '@/services/suwayomi';

export function useChapters(mangaId: number | undefined, limit = 1000, offset = 0) {
  return useQuery({
    queryKey: ['chapters', mangaId, limit, offset],
    queryFn: () => listChapters(mangaId!, limit, offset),
    enabled: typeof mangaId === 'number' && mangaId > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
```

- [ ] **Step 4: `src/hooks/useChapterPages.ts`**

```ts
// src/hooks/useChapterPages.ts
import { useQuery } from '@tanstack/react-query';
import { getChapterPages } from '@/services/suwayomi';
import type { ChapterPages } from '@/types/manga';

export function useChapterPages(chapterId: number | undefined) {
  return useQuery<ChapterPages>({
    queryKey: ['chapter-pages', chapterId],
    queryFn: () => getChapterPages(chapterId!),
    enabled: typeof chapterId === 'number' && chapterId > 0,
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
```

- [ ] **Step 5: `src/hooks/useTrending.ts`**

```ts
// src/hooks/useTrending.ts
import { useQuery } from '@tanstack/react-query';
import { listTrending } from '@/services/suwayomi';

export function useTrending(limit = 5) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: () => listTrending(limit),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
```

- [ ] **Step 6: `src/hooks/useNewReleases.ts`**

```ts
// src/hooks/useNewReleases.ts
import { useQuery } from '@tanstack/react-query';
import { listNewReleases } from '@/services/suwayomi';

export function useNewReleases(limit = 12) {
  return useQuery({
    queryKey: ['new-releases', limit],
    queryFn: () => listNewReleases(limit),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
```

- [ ] **Step 7: `src/hooks/useSearch.ts`**

```ts
// src/hooks/useSearch.ts
import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { searchManga } from '@/services/suwayomi';
import { SEARCH_DEBOUNCE_MS } from '@/lib/constants';

export function useSearch(rawQuery: string) {
  const [debounced, setDebounced] = useState(rawQuery);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(rawQuery), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [rawQuery]);

  const query = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => searchManga(debounced, 8),
    enabled: debounced.trim().length > 0,
    staleTime: 30 * 1000,
    gcTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  return { ...query, debouncedQuery: debounced };
}
```

- [ ] **Step 8: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep -E "useManga|useChapter|useTrending|useNewReleases|useSearch|useMangaCatalog" | head -20
```

Atteso: errori in `pages/HomePage.tsx`, `pages/MangaDetailPage.tsx`, `pages/ReaderPage.tsx`, `components/home/Hero.tsx`, `components/home/HeroCovers.tsx` ecc. — i consumer ancora usano UUID stringhe. Verranno aggiornati nei task UI.

- [ ] **Step 9: Commit**

```bash
git add src/hooks/useManga.ts src/hooks/useMangaCatalog.ts src/hooks/useChapters.ts src/hooks/useChapterPages.ts src/hooks/useTrending.ts src/hooks/useNewReleases.ts src/hooks/useSearch.ts
git commit -m "$(cat <<'EOF'
refactor(hooks): server-state hooks puntano a Suwayomi

Cambiano import (@/services/mangadex → @/services/suwayomi) e firme
(id: string → number; mangaId: string → number; chapterId: string →
number). I queryKey TanStack Query restano invariati ('manga', 'catalog',
'chapters', 'chapter-pages', 'trending', 'new-releases', 'search').

NOTA: errori tsc residui nei consumer UI — verranno risolti in Task 14
e Phase E.
EOF
)"
```

---

### Task 13: `useTags` removal + `useReadingDirection` simplify + `useNumericParam` helper

**Files:**
- Delete: `src/hooks/useTags.ts`
- Modify: `src/hooks/useReadingDirection.ts`
- Create: `src/lib/useNumericParam.ts`

- [ ] **Step 1: Rimuovi `useTags`**

```bash
git rm src/hooks/useTags.ts
```

`useTags` era specifico per MangaDex (chiamava `listTags()` per recuperare i tag genere). Suwayomi non espone un'API equivalente nello stesso shape, e i pochi consumer di `useTags` saranno rimossi nei task UI.

- [ ] **Step 2: Verifica nessun consumer di useTags**

```bash
grep -rn 'useTags' src/ 2>&1 || echo "nessun riferimento residuo"
```

Atteso: `nessun riferimento residuo`. Se ci sono consumer, va rimossa la chiamata in quei file (probabilmente nessuno).

- [ ] **Step 3: `src/hooks/useReadingDirection.ts`**

```ts
// src/hooks/useReadingDirection.ts
import { useUiStore } from '@/store/uiStore';
import type { Manga, ReadingDirection } from '@/types/manga';

/**
 * Default RTL: il source MangaWorld ospita ~95% manga giapponesi.
 * L'utente può forzare ltr/rtl via DirectionToggle (uiStore.readerDirectionOverride).
 *
 * Il parametro `manga` resta in firma per compatibilità con il chiamante;
 * potrà essere riutilizzato in futuro per logica detection più sofisticata
 * (es. genre-based, originalLanguage da Suwayomi v2 schema).
 */
export function useReadingDirection(_manga: Pick<Manga, 'id'> | undefined): ReadingDirection {
  const override = useUiStore((s) => s.readerDirectionOverride);
  if (override) return override;
  return 'rtl';
}
```

> Cambia: rimosso il check su `manga.originalLanguage` (campo non più presente nel tipo `Manga` post-Suwayomi). Il parametro `_manga` resta unused-ma-tollerato (prefisso underscore = ignorato da ESLint `@typescript-eslint/no-unused-vars`).

- [ ] **Step 4: `src/lib/useNumericParam.ts` (NEW)**

```ts
// src/lib/useNumericParam.ts — helper per parsare React Router :id come number
import { useParams } from 'react-router-dom';

/**
 * Estrae un parametro di rotta come numero. Ritorna `undefined` se assente o
 * non parsabile a intero positivo.
 *
 * Esempio: route '/manga/:id', URL '/manga/42' → useNumericParam('id') === 42
 */
export function useNumericParam(name: string): number | undefined {
  const params = useParams<Record<string, string | undefined>>();
  const raw = params[name];
  if (typeof raw !== 'string') return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}
```

- [ ] **Step 5: Verifica build**

```bash
npx tsc --noEmit 2>&1 | grep -E "useTags|useReadingDirection|useNumericParam" | head -5
```

Atteso: nessun errore in questi file. Errori altrove (UI consumer) attesi.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
refactor(hooks): rimuove useTags, semplifica useReadingDirection, aggiunge useNumericParam

- useTags eliminato (era MangaDex-specific, Suwayomi non ha equivalente)
- useReadingDirection: default RTL fisso, niente più check su originalLanguage
  (campo non più nel tipo Manga). Override manuale via uiStore preservato.
- useNumericParam(name): nuovo helper in lib/. Parsifica :id stringa di
  React Router a number, undefined se invalid. Userà MangaDetailPage e
  ReaderPage per accedere agli ID Suwayomi numerici.
EOF
)"
```

---

## Phase E — UI updates (Tasks 14-17)

### Task 14: `CoverImage` simplification

**Files:**
- Modify: `src/components/ui/CoverImage.tsx`

`CoverImage` non costruisce più URL via `coverUrlFor`/`buildCoverUrl` (rimossi insieme a `services/mangadex`). Ora riceve direttamente `manga.thumbnailUrl` (già completo, fallback proxy applicato dal mapper).

- [ ] **Step 1: Sostituisci `src/components/ui/CoverImage.tsx`**

```tsx
// src/components/ui/CoverImage.tsx
import { useState, type ImgHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import type { Manga } from '@/types/manga';
import { cn } from '@/lib/cn';
import { Skeleton } from './Skeleton';

type CoverSize = 'sm' | 'md' | 'lg' | 'xl';

interface CoverImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  manga: Pick<Manga, 'id' | 'thumbnailUrl' | 'title' | 'jp' | 'genres'>;
  size: CoverSize;       // hint visuale, non più legato a query string
  rounded?: string;
}

/** Fallback kanji per quando l'immagine non carica. */
function fallbackKanji(manga: Pick<Manga, 'jp' | 'title'>): string {
  if (manga.jp && manga.jp.length > 0) return manga.jp[0]!;
  if (manga.title && manga.title.length > 0) return manga.title[0]!;
  return '読';
}

function fallbackHue(id: number): number {
  const s = String(id);
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function CoverImage({ manga, rounded = 'rounded-md', className, ...rest }: CoverImageProps) {
  const url = manga.thumbnailUrl;
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>(url ? 'loading' : 'error');

  if (state === 'error' || !url) {
    const hue = fallbackHue(manga.id);
    return (
      <div
        className={cn('relative overflow-hidden grid place-items-center', rounded, className)}
        style={{
          background: `radial-gradient(circle at 30% 30%, hsl(${hue} 40% 35%), hsl(${(hue + 30) % 360} 30% 18%))`,
        }}
        aria-label={manga.title}
      >
        <span className="font-jp font-bold text-bg/90 text-[clamp(28px,12cqw,72px)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
              style={{ containerType: 'inline-size' as never }}>
          {fallbackKanji(manga)}
        </span>
        <span className="absolute bottom-2 left-2 right-2 text-bg/95 font-serif text-sm leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">
          {manga.title}
        </span>
      </div>
    );
  }

  return (
    <div className={cn('relative overflow-hidden', rounded, className)}>
      {state === 'loading' && <Skeleton className="absolute inset-0" />}
      <motion.img
        src={url}
        alt={manga.title}
        loading="lazy"
        decoding="async"
        onLoad={() => setState('loaded')}
        onError={() => setState('error')}
        initial={{ opacity: 0 }}
        animate={{ opacity: state === 'loaded' ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="absolute inset-0 h-full w-full object-cover"
        {...rest}
      />
    </div>
  );
}
```

Cambiamenti chiave:
- Rimosso import di `coverUrlFor`/`CoverSize` da services
- `url = manga.thumbnailUrl` direttamente (già URL completo)
- `fallbackHue(id)` ora accetta `number` invece di `string` (ID Suwayomi numerici)
- Tipo prop `size` mantiene il vecchio nome `CoverSize` ma è un'enum locale (hint visuale, non più dimensione pixel)

- [ ] **Step 2: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep "CoverImage" | head -5
```

Atteso: nessun errore in `CoverImage.tsx`. Eventuali errori nei consumer arrivano dai prop di `manga` con campi vecchi (`coverFile` invece di `thumbnailUrl`) — saranno risolti dai mapper Suwayomi.

- [ ] **Step 3: Commit**

```bash
git add src/components/ui/CoverImage.tsx
git commit -m "$(cat <<'EOF'
refactor(ui): CoverImage usa thumbnailUrl diretto da Manga (Suwayomi)

- Rimossi import coverUrlFor / buildCoverUrl (verrebbero da services/
  mangadex che andremo a cancellare)
- url = manga.thumbnailUrl (già full URL pronto, anche con fallback proxy
  applicato dal mapper Suwayomi)
- fallbackHue(id: number) — ID Suwayomi numerici
- Logica fallback gradient + kanji invariata
EOF
)"
```

---

### Task 15: `Hero` / `HeroMeta` / `HeroCovers` / `TrendingCard` adapt

**Files:**
- Modify: `src/components/home/HeroMeta.tsx`
- Modify: `src/components/home/Hero.tsx`
- Modify: `src/components/home/HeroCovers.tsx`
- Modify: `src/components/home/TrendingCard.tsx`

Rimuove le stat MangaDex-specifiche (rating score, total catalog count) e adatta a IDs numerici.

- [ ] **Step 1: `src/components/home/HeroMeta.tsx`**

```tsx
// src/components/home/HeroMeta.tsx
import { motion } from 'framer-motion';

export function HeroMeta() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-6"
    >
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">MangaWorld</span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">Catalogo</span>
      </div>
      <div className="w-px h-7 bg-text-primary/[0.12]" />
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">96%</span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">in italiano</span>
      </div>
      <div className="w-px h-7 bg-text-primary/[0.12]" />
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">0</span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">pubblicità</span>
      </div>
    </motion.div>
  );
}
```

Cambia: rimossa la prop `totalManga` e l'AnimatedNumber. Stat statica "MangaWorld / Catalogo".

- [ ] **Step 2: `src/components/home/Hero.tsx`**

```tsx
// src/components/home/Hero.tsx
import { useNavigate, Link } from 'react-router-dom';
import { Play, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { lineRise } from '@/lib/motion';
import { useLibraryStore } from '@/store/libraryStore';
import { useManga } from '@/hooks/useManga';
import { useUiStore } from '@/store/uiStore';
import { Button } from '@/components/ui/Button';
import { HeroCovers } from './HeroCovers';
import { HeroMeta } from './HeroMeta';

export function Hero() {
  const navigate = useNavigate();
  const openSearch = useUiStore((s) => s.openSearch);
  const progress = useLibraryStore((s) => s.progress);
  const lastEntries = Object.entries(progress).sort(
    ([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt),
  );
  const lastMangaId = lastEntries[0]?.[0];
  const lastEntry = lastEntries[0]?.[1];
  // lastMangaId è una string (chiave di progress); per useManga serve number
  const lastMangaIdNum = lastMangaId ? Number(lastMangaId) : undefined;
  const { data: lastManga } = useManga(
    Number.isFinite(lastMangaIdNum) ? lastMangaIdNum : undefined,
  );

  const onPrimary = () => {
    if (lastMangaId && lastEntry) {
      navigate(`/reader/${lastMangaId}/${lastEntry.lastChapterId}?page=${lastEntry.lastPage}`);
    } else {
      const firstShelf = document.getElementById('home-trending');
      firstShelf?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="relative mb-14">
      <motion.div
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 bg-surface-1 border border-text-primary/[0.08] rounded-full text-xs text-text-secondary mb-[18px] font-medium"
      >
        <span className="bg-vermilion text-bg font-jp font-bold px-2.5 py-0.5 rounded-full text-[11px]">特集</span>
        <span>In primo piano · MangaWorld</span>
      </motion.div>

      <div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
        <div>
          <motion.h1
            initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
            className="font-serif font-semibold text-[clamp(48px,6vw,84px)] leading-[0.94] -tracking-[0.035em] mb-5 text-text-primary"
          >
            <motion.span variants={lineRise} className="block">Le storie</motion.span>
            <motion.span variants={lineRise} className="block">
              <em className="not-italic font-medium text-vermilion font-serif italic">che camminano</em>
            </motion.span>
            <motion.span variants={lineRise} className="block">con te.</motion.span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-[17px] leading-[1.55] text-text-secondary max-w-[480px] mb-8"
          >
            Catalogo italiano completo da MangaWorld. Tutti i capitoli, dal primo all'ultimo. Solo le pagine che vuoi leggere.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-3 mb-9"
          >
            <Button variant="primary" leftIcon={Play} onClick={onPrimary}>
              {lastManga && lastEntry
                ? `Riprendi da ${lastManga.title}`
                : 'Esplora il catalogo'}
            </Button>
            <Button variant="outline" leftIcon={Search} onClick={openSearch}>
              Cerca opere
            </Button>
            <Link to="/library">
              <Button variant="ghost">La mia libreria →</Button>
            </Link>
          </motion.div>

          <HeroMeta />
        </div>

        <HeroCovers />
      </div>
    </header>
  );
}
```

Cambia:
- Rimosso import `useMangaCatalog` e relativa chiamata `catalog`
- Rimossa prop `totalManga` da `<HeroMeta />`
- `lastMangaIdNum`: parsing string→number per `useManga`
- Stringa pillola "settimana del 7 maggio" → "MangaWorld"
- Blurb aggiornato a riflettere il source (mangaworld italiana)
- Bottone "Riprendi da X — Cap. N" semplificato a "Riprendi da X" (chapterId Suwayomi è numerico, slice non significativo)

- [ ] **Step 3: `src/components/home/HeroCovers.tsx`**

```tsx
// src/components/home/HeroCovers.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';
import { useTrending } from '@/hooks/useTrending';
import { FEATURED_IDS, FEATURED_STAMPS } from '@/data/featuredHero';
import type { Manga } from '@/types/manga';

const POSITIONS = [
  { className: 'w-[240px] h-[340px] top-[60px] left-0',     rot: -10, z: 'z-20' },
  { className: 'w-[260px] h-[360px] top-[30px] left-[160px]', rot:   4, z: 'z-30' },
  { className: 'w-[220px] h-[320px] top-[100px] left-[350px]', rot:  11, z: 'z-10' },
];

export function HeroCovers() {
  const featured = useMangaCatalog({ ids: FEATURED_IDS }, FEATURED_IDS.length > 0);
  const trending = useTrending(3);

  // fallback: se i FEATURED_IDS non sono validi (database Suwayomi ricreato,
  // ID rinumerati, ecc.), usa top trending
  const list: Manga[] =
    featured.data && featured.data.data.length > 0
      ? featured.data.data.slice(0, 3)
      : (trending.data ?? []).slice(0, 3);

  if (!list.length) return null;

  return (
    <div className="relative h-[460px] [perspective:1200px]">
      {list.map((m, i) => {
        const pos = POSITIONS[i] ?? POSITIONS[0]!;
        const stamp = FEATURED_STAMPS[i] ?? m.jp[0] ?? '読';
        return (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 40, rotate: pos.rot, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, rotate: pos.rot, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.15, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -12, rotate: 0, scale: 1.03, zIndex: 50 }}
            className={`absolute ${pos.className} ${pos.z} rounded-lg shadow-lift overflow-visible cursor-pointer`}
          >
            <Link to={`/manga/${m.id}`} className="block relative h-full w-full rounded-lg overflow-hidden">
              <CoverImage manga={m} size="lg" rounded="rounded-lg" className="absolute inset-0" />
              <span className="absolute top-3.5 right-3.5 w-9 h-9 bg-vermilion text-bg rounded-md grid place-items-center font-jp font-bold text-lg rotate-6 shadow-[0_2px_6px_rgb(var(--vermilion)/0.35)]">
                {stamp}
              </span>
            </Link>
          </motion.div>
        );
      })}

      <div className="absolute -top-8 right-5 w-[180px] h-[180px] border border-dashed border-text-primary/20 rounded-full animate-spin-slow pointer-events-none" />
      <div className="absolute bottom-8 left-14 w-20 h-px bg-vermilion -rotate-3 opacity-70" />
      <div className="absolute bottom-0 -right-2.5 font-jp font-black text-[110px] leading-none -tracking-[0.05em] text-surface-2 pointer-events-none select-none">
        物語
      </div>
    </div>
  );
}
```

Cambia: `useMangaCatalog({ ids: FEATURED_IDS, limit: 3 })` → `useMangaCatalog({ ids: FEATURED_IDS })` (Suwayomi non usa limit per i lookup multi-id; il nostro service fa get parallelo).

- [ ] **Step 4: `src/components/home/TrendingCard.tsx`**

```tsx
// src/components/home/TrendingCard.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import type { Manga } from '@/types/manga';
import { fadeUp } from '@/lib/motion';

const RANK_TONES = [
  'bg-vermilion text-bg border-vermilion',
  'bg-gold text-bg border-gold',
  'bg-matcha text-bg border-matcha',
];

interface TrendingCardProps { manga: Manga; rank: number }

export function TrendingCard({ manga, rank }: TrendingCardProps) {
  const tone = RANK_TONES[rank] ?? 'bg-surface-1 text-text-primary border-vermilion';
  return (
    <motion.div variants={fadeUp}>
      <Link to={`/manga/${manga.id}`} className="group block relative transition-transform hover:-translate-y-1.5">
        <div className="relative w-full aspect-[2/3] rounded-md shadow-paper overflow-hidden mb-3 transition-shadow group-hover:shadow-lift">
          <span className={`absolute -top-2 -left-2 z-10 grid place-items-center w-9 h-9 rounded-full border-2 font-serif font-bold text-base shadow-paper ${tone}`}>
            {rank + 1}
          </span>
          <CoverImage manga={manga} size="md" className="absolute inset-0" />
        </div>
        <div className="px-1">
          <div className="font-serif font-semibold text-[15.5px] leading-tight -tracking-[0.015em] mb-1">
            {manga.title}
          </div>
          <div className="flex items-center gap-2 text-[11.5px] text-text-tertiary">
            <span>{manga.genres[0] ?? '—'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
```

Cambia: rimossa la stat `★ rating` (Suwayomi non lo espone). Resta solo il primo genere come info secondaria.

- [ ] **Step 5: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep -E "Hero|TrendingCard" | head -10
```

Atteso: nessun errore in questi file (gli errori restanti sono in HomePage / ContinueCard / NewItem / pages — sistemati nei task seguenti).

- [ ] **Step 6: Commit**

```bash
git add src/components/home/Hero.tsx src/components/home/HeroMeta.tsx src/components/home/HeroCovers.tsx src/components/home/TrendingCard.tsx
git commit -m "$(cat <<'EOF'
refactor(home): adatta Hero/HeroMeta/HeroCovers/TrendingCard a Suwayomi

- HeroMeta: prop totalManga rimossa (Suwayomi non espone count globale).
  Stat statica 'MangaWorld / Catalogo'.
- Hero: rimossa chiamata a useMangaCatalog(limit: 1). Pillola superiore
  e blurb aggiornati a riflettere il source. lastMangaIdNum: parse
  string→number per useManga.
- HeroCovers: useMangaCatalog({ ids }) senza limit; il service Suwayomi
  fa get paralleli quando ids[] è popolato.
- TrendingCard: rimossa stat ★ rating (Suwayomi non la espone). Solo
  primo genere come info secondaria.
EOF
)"
```

---

### Task 16: `featuredHero.ts` con IDs Suwayomi

**Files:**
- Modify: `src/data/featuredHero.ts`

- [ ] **Step 1: Sostituisci `src/data/featuredHero.ts`**

Sostituisci `<NARUTO_ID>`, `<OP_ID>`, `<VAGABOND_ID>` con i 3 valori numerici scoperti in Task 1 Step 3:

```ts
// src/data/featuredHero.ts — 3 manga curati per la hero (con fallback)
//
// IDs scoperti in Task 1 Step 3 via search nel source MangaWorld.
// Se uno di questi ID non è più valido (database Suwayomi ricreato,
// rinumerazione), HeroCovers fa fallback sui top 3 trending.
export const FEATURED_IDS: number[] = [
  <NARUTO_ID>,   // Naruto
  <OP_ID>,       // One Piece
  <VAGABOND_ID>, // Vagabond
];

export const FEATURED_STAMPS: Record<number, string> = {
  0: '忍',  // ninja, per Naruto
  1: '海',  // mare, per One Piece
  2: '朱',  // vermilion, per Vagabond
};
```

> **Nota sui kanji stamp**: l'originale aveva `朱/闇/海` (Vagabond/Berserk/One Piece). Adatto: Naruto va con `忍` (shinobi), One Piece resta `海` (mare), Vagabond mantiene `朱` (vermilion). Se preferisci altri ideogrammi, sostituisci.

- [ ] **Step 2: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep "featuredHero" | head -3
```

Atteso: nessun errore.

- [ ] **Step 3: Commit**

```bash
git add src/data/featuredHero.ts
git commit -m "$(cat <<'EOF'
refactor(data): featuredHero IDs aggiornati a numerici Suwayomi

Sostituiti i 3 UUID MangaDex (Vagabond/Berserk/One Piece) con i 3 ID
Suwayomi numerici (Naruto/One Piece/Vagabond) scoperti in Task 1.
Stamp adattati: 忍 (Naruto), 海 (One Piece), 朱 (Vagabond).
EOF
)"
```

---

### Task 17: `MangaDetailPage` + `ReaderPage` route + `ContinueCard` + `NewItem` + `HomePage`

**Files:**
- Modify: `src/pages/MangaDetailPage.tsx`
- Modify: `src/pages/ReaderPage.tsx`
- Modify: `src/pages/HomePage.tsx`
- Modify: `src/components/home/ContinueCard.tsx`

I componenti che leggono `:id` / `:chapterId` da React Router devono ora parsarli a number per chiamare hooks Suwayomi-tipi.

- [ ] **Step 1: `src/pages/MangaDetailPage.tsx`**

Modifica per usare `useNumericParam` invece di `useParams<{ id: string }>()`:

```tsx
// src/pages/MangaDetailPage.tsx
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { DetailHero } from '@/components/detail/DetailHero';
import { SynopsisBlock } from '@/components/detail/SynopsisBlock';
import { InfoGrid } from '@/components/detail/InfoGrid';
import { TagRow } from '@/components/detail/TagRow';
import { ChapterList } from '@/components/detail/ChapterList';
import { Skeleton } from '@/components/ui/Skeleton';
import { useManga } from '@/hooks/useManga';
import { useChapters } from '@/hooks/useChapters';
import { useLibraryStore } from '@/store/libraryStore';
import { useNumericParam } from '@/lib/useNumericParam';

export default function MangaDetailPage() {
  const id = useNumericParam('id');
  const navigate = useNavigate();
  const { data: manga, isLoading: loadingManga, error } = useManga(id);
  const { data: chaptersResp, isLoading: loadingChapters } = useChapters(id);
  const progress = useLibraryStore((s) => (id ? s.progress[String(id)] : null));

  if (error) {
    return (
      <div className="px-9 py-9 max-w-[1280px] mx-auto">
        <div className="font-jp text-[120px] leading-none text-vermilion mb-4">失</div>
        <h1 className="font-serif text-3xl mb-2">Manga non trovato</h1>
        <p className="text-text-secondary mb-6">{String(error)}</p>
        <Link to="/" className="text-vermilion underline">Torna al catalogo</Link>
      </div>
    );
  }

  if (loadingManga || !manga) {
    return (
      <div className="px-9 py-9 max-w-[1280px] mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-1 border border-text-primary/[0.08] rounded-full text-[13px] font-medium text-text-secondary mb-7 hover:text-text-primary hover:border-text-primary/20 hover:-translate-x-0.5 transition-all"
        >
          <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} /> Catalogo
        </button>
        <div className="grid md:grid-cols-[280px_1fr] gap-9 mb-11">
          <Skeleton className="w-[280px] h-[400px] rounded-lg" />
          <div className="space-y-3">
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const chapters = chaptersResp?.data ?? [];
  const firstChapterId = chapters[0]?.id ?? null;
  const currentChapterId = progress?.lastChapterId ?? null;

  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 px-4 py-2 bg-surface-1 border border-text-primary/[0.08] rounded-full text-[13px] font-medium text-text-secondary mb-7 hover:text-text-primary hover:border-text-primary/20 hover:-translate-x-0.5 transition-all"
      >
        <ChevronLeft className="h-3.5 w-3.5" strokeWidth={2.2} /> Indietro
      </button>

      <DetailHero
        manga={manga}
        totalChapters={chapters.length}
        firstChapterId={firstChapterId}
      />

      <div className="grid md:grid-cols-[1.1fr_1fr] gap-11">
        <div>
          <SynopsisBlock syn={manga.syn} />
          <InfoGrid manga={manga} />
          <TagRow genres={manga.genres} />
        </div>
        <ChapterList
          chapters={chapters}
          isLoading={loadingChapters}
          mangaId={manga.id}
          currentChapterId={currentChapterId}
        />
      </div>
    </div>
  );
}
```

Cambiamenti chiave:
- `useNumericParam('id')` invece di `useParams<{ id: string }>()`
- `progress[String(id)]` per uniformità con il pattern di chiavi (libraryStore usa string)
- `firstChapterId = chapters[0]?.id` (Suwayomi ritorna ordinato ASC; il primo è il capitolo 1; **NB**: in MangaDex era `chapters[chapters.length-1]` perché ordinato DESC)
- `firstChapterId` ora è `number | null` invece di `string | null` — propagare a `DetailHero` (vedi Step 4)

- [ ] **Step 2: Aggiorna prop tipi di `DetailHero` (file `src/components/detail/DetailHero.tsx`)**

Trova il blocco interface e modifica `firstChapterId: string | null` in `firstChapterId: number | null`. Il resto del file è invariato perché chapter id viene usato solo nella URL:

```ts
// src/components/detail/DetailHero.tsx — aggiorna l'interface DetailHeroProps
interface DetailHeroProps {
  manga: Manga;
  totalChapters: number;
  firstChapterId: number | null;  // era: string | null
}
```

- [ ] **Step 3: Aggiorna prop tipi di `ChapterList` (file `src/components/detail/ChapterList.tsx`)**

```ts
// src/components/detail/ChapterList.tsx — aggiorna ChapterListProps
interface ChapterListProps {
  chapters: Chapter[] | undefined;
  isLoading: boolean;
  mangaId: number;                       // era: string
  currentChapterId: string | null;       // resta string (chiave libraryStore)
}
```

E aggiorna anche `ChapterRow` se ha `mangaId` come prop:
```ts
// src/components/detail/ChapterRow.tsx
interface ChapterRowProps {
  chapter: Chapter;
  mangaId: number;                       // era: string
  isCurrent: boolean;
  isRead: boolean;
}
```

Le URL nei `<Link>` dei vari componenti restano `to={`/reader/${mangaId}/${chapter.id}?page=1`}` — interpolazione di number in template literal funziona identicamente.

- [ ] **Step 4: `src/pages/ReaderPage.tsx`**

Cambiamenti minimi: `useParams` con coercion a number per `mangaId` e `chapterId`. Le altre logiche (page-turn, prefetch, swipe, ecc.) restano invariate.

Trova il blocco di parsing dei params:
```tsx
// PRIMA
const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();
```

Sostituisci con:
```tsx
const { mangaId: mangaIdRaw, chapterId: chapterIdRaw } = useParams<{ mangaId: string; chapterId: string }>();
const mangaId = mangaIdRaw ? parseInt(mangaIdRaw, 10) : undefined;
const chapterId = chapterIdRaw ? parseInt(chapterIdRaw, 10) : undefined;
```

Ricerca poi tutti i `mangaId!` e verifica che abbiano senso come `number` (sì — vengono passati a `useManga(mangaId)`, `useChapters(mangaId)`, `useChapterPages(chapterId)`, ecc., che ora accettano `number | undefined`).

Inoltre, modifica le chiamate a `setProgress` / `useReadingProgress` per usare stringhe (chiavi libraryStore):
```tsx
// useReadingProgress(mangaId) — il hook accetta string | undefined per coerenza con libraryStore
const { save, flush } = useReadingProgress(mangaId !== undefined ? String(mangaId) : undefined);

// e in save:
save(String(chapterId), page);
```

> **Aggiorna `useReadingProgress`** per accettare ancora `string | undefined`:
> Il file `src/hooks/useReadingProgress.ts` (modificato in Phase B Task 5) accetta `mangaId: string | undefined` (chiave libraryStore). Verifica firma corretta.

Verifica anche:
- `goToPage`, `goNext`, `goPrev` invariati (URL params restano string)
- `EndOfChapterPanel` riceve `mangaId={String(mangaId!)}` o equivalente: aggiusta come prop `string` se serve, oppure cambia firma del componente — più semplice: passa `String(mangaId!)`:

```tsx
{showEnd && (
  <EndOfChapterPanel
    mangaId={String(mangaId!)}
    chapterNumber={currentChapter?.number ?? '—'}
    nextChapterId={nextChapter ? String(nextChapter.id) : null}
    onDismiss={() => setShowEnd(false)}
  />
)}
```

`EndOfChapterPanel.tsx` usa già `mangaId` come string per costruire URL `/manga/${mangaId}` e `/reader/${mangaId}/${nextChapterId}`. Resta `string`.

- [ ] **Step 5: `src/pages/HomePage.tsx`**

Cambiamenti:
- Continue cards usano IDs string in `progressMap` keys; `useMangaCatalog({ ids: continueIds })` ora si aspetta `number[]`. Conversione necessaria.

```tsx
// src/pages/HomePage.tsx — aggiorna la sezione di calcolo continueIds
const continueIds: number[] = Object.entries(progressMap)
  .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
  .slice(0, 4)
  .map(([id]) => parseInt(id, 10))
  .filter((n) => Number.isFinite(n));

const continueCatalog = useMangaCatalog(
  { ids: continueIds },
  continueIds.length > 0,
);
```

Il resto del file invariato. Solo la dichiarazione di `continueIds` cambia tipo.

- [ ] **Step 6: `src/components/home/ContinueCard.tsx`**

Probabilmente il chapterId viene già usato in template literal — verifica e fixa solo se i tipi sono in conflitto:

```tsx
// src/components/home/ContinueCard.tsx — verifica firma:
interface ContinueCardProps {
  manga: Manga;
  chapterId: string;          // resta string, è la chiave libraryStore
  chapterNumber: string;
  page: number;
  lastReadLabel: string;
}
```

`HomePage` passa `chapterId={entry.lastChapterId}` (già string). OK.

L'URL `to={`/reader/${manga.id}/${chapterId}?page=${page}`}` interpola `manga.id` (number) e `chapterId` (string) in template literal — funziona.

- [ ] **Step 7: Verifica tipi**

```bash
npx tsc --noEmit 2>&1 | grep -E "error TS" | head -20
```

Atteso: numero di errori SCESO drasticamente. Eventuali residui sono in `services/mangadex/*` (cancelliamo nel Task 18) o nei file MangaDex test.

- [ ] **Step 8: Commit**

```bash
git add src/pages/MangaDetailPage.tsx src/pages/ReaderPage.tsx src/pages/HomePage.tsx src/components/home/ContinueCard.tsx src/components/detail/DetailHero.tsx src/components/detail/ChapterList.tsx src/components/detail/ChapterRow.tsx
git commit -m "$(cat <<'EOF'
refactor(pages): adatta routes a IDs numerici Suwayomi

- MangaDetailPage usa useNumericParam('id'); progress[String(id)] per
  uniformità con libraryStore.
- ReaderPage parsa mangaId/chapterId da string a number; useReadingProgress
  riceve String(mangaId) per chiave libraryStore. EndOfChapterPanel riceve
  String(mangaId) e String(nextChapter.id).
- HomePage continueIds: parsa string→number via parseInt + filter
  Number.isFinite, da passare a useMangaCatalog({ ids: number[] }).
- DetailHero, ChapterList, ChapterRow: prop firstChapterId/mangaId
  da string a number.

URL routes invariati (i template literal interpolano number nativamente).
EOF
)"
```

---

## Phase F — Cleanup + verifica finale (Tasks 18-20)

### Task 18: Rimuovere `services/mangadex/`

**Files:**
- Delete: `src/services/mangadex/` (intera cartella, ~8 file + tests)

A questo punto il progetto compila usando solo Suwayomi. Cancelliamo la vecchia cartella MangaDex.

- [ ] **Step 1: Verifica nessun import residuo da services/mangadex**

```bash
grep -rn '@/services/mangadex' src/ 2>&1 || echo "nessun import residuo"
```

Atteso: `nessun import residuo`. Se invece ci sono import, sistemali prima di procedere.

- [ ] **Step 2: Cancella la cartella**

```bash
git rm -r src/services/mangadex/
```

Atteso: ~8 file source + 4 file test (`mappers.test.ts`, `cover.test.ts`, ecc.) rimossi.

- [ ] **Step 3: Verifica build**

```bash
npx tsc --noEmit 2>&1 | grep -c "error TS"
npm run lint 2>&1 | tail -3
npm test 2>&1 | tail -5
```

Atteso:
- `tsc`: 0 errori (oppure 1-2 errori residui in altri file da fixare prima del prossimo task)
- `lint`: 0 errori
- `test`: tutti i test passano (suwayomi + lib + store)

Se ci sono errori tsc, prima fixali (probabilmente piccoli — type alignment). Non andare avanti finché tsc non è verde.

- [ ] **Step 4: Verifica build completa**

```bash
npm run build 2>&1 | tail -8
```

Atteso: build completa con successo, dist/ creata, niente warning critici.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: rimuove src/services/mangadex/ — migrazione Suwayomi completa

Yomi ora parla esclusivamente con Suwayomi (MangaWorld italiana). Tutti
i consumer sono stati aggiornati nei task precedenti. Rimossi:
- src/services/mangadex/{client,types,cover,mappers,manga,chapter,tags,index}.ts
- src/services/mangadex/__tests__/{cover,mappers}.test.ts

tsc + lint + build + test tutti puliti.
EOF
)"
```

---

### Task 19: Verifica live end-to-end

**Files:**
- Read-only: nessun file modificato (solo verifica visuale)

Test manuale con Suwayomi running e MangaWorld extension installata.

- [ ] **Step 1: Verifica Suwayomi running**

```bash
curl -s http://localhost:4567/api/v1/about | head -c 100
```

Atteso: `{"name":"Suwayomi-Server"...`. Se non risponde, `docker start suwayomi`.

- [ ] **Step 2: Avvia dev server**

```bash
npm run dev
```

Apri `http://localhost:5173` in Safari.

- [ ] **Step 3: Checklist visuale (acceptance criteria spec §11)**

Verifica una per una:

1. **Splash 読** appare per ~50ms al primo caricamento, poi scompare.
2. **Home `/`** mostra:
   - Hero con titolo "Le storie / che camminano / con te." animato linea-per-linea
   - Pillola "特集 In primo piano · MangaWorld" vermilion
   - 3 cover ruotate dei featured (Naruto/One Piece/Vagabond) con stamp 忍/海/朱
   - Stat: "MangaWorld / Catalogo · 96% in italiano · 0 pubblicità"
   - Shelf "Stai leggendo": vuota (libreria appena migrata)
   - Shelf "Tendenze" con top 5 popular reali
   - Shelf "Novità" con top 6 latest
   - 6 genre cards
   - Footer con `localhost:4567` invece di `api.mangadex.org`. **NB**: il footer attuale ha hardcoded "api.mangadex.org", da aggiornare in HomePage.tsx alla pillola finale (cerca la string).

   Se trovi `api.mangadex.org` in `src/pages/HomePage.tsx`, sostituisci con `localhost:4567 (Suwayomi)`. Commit a parte:
   ```bash
   git add src/pages/HomePage.tsx
   git commit -m "fix(home): aggiorna footer pillola sorgente da mangadex.org a Suwayomi"
   ```

3. **Search ⌘K**:
   - Digita "naruto" → dopo 300ms appare lista
   - Click su Naruto → URL diventa `/manga/<NARUTO_ID>` (numerico)

4. **Detail Naruto**:
   - Cover, titolo, sinossi italiana
   - Stat card con "Capitoli: ~700" (variabile in base allo stato MangaWorld)
   - Lista capitoli reali, dal cap. 1 al cap. 700+

5. **Aggiungi alla libreria**:
   - Click "Aggiungi alla libreria" → bottone diventa matcha "Nella libreria"
   - Toast `本棚 "Naruto" aggiunto alla libreria`
   - Sidebar mostra badge con `1` accanto a "Libreria"
   - Vai su `/library` → vedi Naruto

6. **Reader**:
   - Click sul capitolo 1 → URL diventa `/reader/<NARUTO_ID>/<CH1_ID>?page=1`
   - Splash 読 in caricamento (~1-3s, Suwayomi scarica le immagini da mangaworld al primo accesso)
   - Appare la prima pagina reale del manga
   - Top bar visibile, bottom bar con progress + thumbnails
   - Premi `←` (RTL → avanza). La pagina cambia con il page-turn vermilion.
   - URL aggiornato `?page=2`. Refresh: torna a pag. 2.
   - Premi `F` per focus mode → top/bottom bar si nascondono. `F` di nuovo per ripristinare.
   - Click sull'icona zoom `+` → l'immagine si ingrandisce.
   - Premi `0` → zoom torna a 1.
   - Premi `ESC` → torna al detail.

7. **Dark mode**:
   - Click su Theme toggle (Monitor/Sun/Moon) → cicla `system → light → dark → system`. Refresh: tema persiste.

8. **Stop Suwayomi container, refresh app**:
   ```bash
   docker stop suwayomi
   ```
   Atteso: app mostra error states puliti (network error sui hooks). Riavvia:
   ```bash
   docker start suwayomi
   ```
   Click "retry" o ricarica la pagina → tutto torna verde.

9. **Console DevTools**:
   - Apri Safari DevTools → tab "Console". Naviga normalmente nell'app.
   - Atteso: nessun `console.error` durante uso normale. Eventuali warning di dev (es. `[vite] connecting`) sono OK.

- [ ] **Step 4: Verifica programmatica finale**

```bash
echo "=== TSC ===" && npx tsc --noEmit 2>&1 | tail -3
echo "" && echo "=== LINT ===" && npm run lint 2>&1 | tail -3
echo "" && echo "=== TEST ===" && npm test 2>&1 | tail -5
echo "" && echo "=== BUILD ===" && npm run build 2>&1 | tail -5
echo "" && echo "=== Niente residui MangaDex ==="
git grep -i mangadex src/ || echo "✓ niente"
```

Atteso:
- `tsc`: 0 errori
- `lint`: 0 errori
- `test`: tutti verdi (~30+ test fra suwayomi mappers + image-url + lib + store)
- `build`: success, dist/ creata
- `niente residui MangaDex`: ✓

Se qualcuno di questi check fallisce, sistema il problema PRIMA di committare. Non skippare.

- [ ] **Step 5: Commit di chiusura migrazione**

```bash
git commit --allow-empty -m "$(cat <<'EOF'
chore: chiusura migrazione Suwayomi — acceptance criteria verificati

Yomi è ora interamente integrata con Suwayomi-Server (MangaWorld italiana
extension). Catalogo italiano completo, tutti i capitoli per le opere
supportate, dal primo all'ultimo.

Acceptance criteria della spec (§11) verificati:
- Suwayomi running, app si carica senza errori
- Home con Hero (Naruto/One Piece/Vagabond), shelves popolate da MangaDex-source
  filter MangaWorld
- ⌘K search trova Naruto e tutti i classici precedentemente assenti
- Detail page mostra ~700 capitoli IT
- "Aggiungi alla libreria" persiste in localStorage
- Reader carica pagine reali via Suwayomi proxy (page-turn fluido,
  prefetch funzionante, zoom/focus/fullscreen OK, refresh preserva ?page=N)
- Dark mode toggle persistito
- Stop/restart container → error states puliti, retry funziona
- Niente console.error durante uso normale
- ESLint, tsc, build, test tutti puliti
- Niente residui MangaDex in src/

Closes spec 2026-05-09-yomi-suwayomi-migration-design.md
EOF
)"
```

---

### Task 20: Verifica finale stato repo

**Files:**
- Read-only: solo `git log`

- [ ] **Step 1: Riepilogo commit**

```bash
git log --oneline | head -25
git log --oneline | wc -l
```

Atteso: ~50+ commit totali (32 della migrazione React + 19-20 di questa migrazione + qualche fix).

- [ ] **Step 2: Verifica tree pulito**

```bash
git status
```

Atteso: `nothing to commit, working tree clean`.

- [ ] **Step 3: Branch state**

```bash
git branch --show-current
```

Atteso: `feat/react-migration` (lo stesso branch della migrazione precedente — abbiamo continuato lì).

Lavoro complete. Il branch è pronto per essere mergiato su `main` o lasciato così.

---

## Riepilogo task

| # | Fase | Titolo |
|---|---|---|
| 1 | A | Scoperta Suwayomi schema + IDs reali |
| 2 | A | Install graphql-request + .env scaffold |
| 3 | A | Update lib/constants.ts |
| 4 | B | Update types/manga.ts |
| 5 | B | libraryStore version 1 → 2 con migrate |
| 6 | C | Suwayomi foundation (types, queries, client) |
| 7 | C | image-url.ts con test |
| 8 | C | mappers.ts con test |
| 9 | C | manga.ts service |
| 10 | C | chapter.ts service |
| 11 | C | index.ts barrel |
| 12 | D | Server-state hooks Suwayomi |
| 13 | D | useTags removal + useReadingDirection + useNumericParam |
| 14 | E | CoverImage simplification |
| 15 | E | Hero/HeroMeta/HeroCovers/TrendingCard adapt |
| 16 | E | featuredHero IDs Suwayomi |
| 17 | E | MangaDetailPage / ReaderPage / HomePage / ContinueCard |
| 18 | F | Rimozione services/mangadex/ |
| 19 | F | Verifica live end-to-end |
| 20 | F | Verifica finale stato repo |

## Self-review checklist (eseguito a fine plan)

1. ✅ Spec coverage: ogni sezione della spec ha un task corrispondente
2. ✅ Placeholder scan: nessun TBD/TODO
3. ✅ Type consistency: nomi e firme allineati fra task
4. ✅ Acceptance criteria coverage (spec §11): mappato sui task finali

---

## Execution handoff

Salvato. Vedi messaggio di handoff dopo il commit del piano.
