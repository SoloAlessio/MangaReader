# Yomi · Migrazione del data layer da MangaDex a Suwayomi

**Data:** 2026-05-09
**Stato:** Approvata in brainstorming · pronta per writing-plans
**Scope:** singola spec, singolo ciclo di implementazione (Tight MVP)
**Spec precedente:** `2026-05-07-yomi-react-migration-design.md` (migrazione vanilla → React)

---

## 1. Obiettivo

Sostituire il backend dati di Yomi: da `api.mangadex.org` (catalogo italiano frammentario, mancano molti classici come Naruto) a un'istanza locale di **Suwayomi-Server** in Docker, con la sorgente **MangaWorld** installata via extension. Il risultato: catalogo italiano completo, tutti i capitoli per le opere supportate, dal primo all'ultimo.

**L'estetica e la UX restano identiche al 100%.** Cambia solo il backend a cui Yomi parla.

---

## 2. Decisioni ferme

| # | Tema | Scelta | Alternativa scartata |
|---|---|---|---|
| 1 | Backend | **Suwayomi-Server** (Docker container locale) | Cloudflare Worker custom; Backend Node scratch |
| 2 | Sorgente | **MangaWorld italiana** (extension Tachiyomi/Mihon) | Multi-source picker UI |
| 3 | Protocollo | **GraphQL** via `graphql-request` | REST `/api/v1/*` legacy |
| 4 | Library/progressi | **Locale (localStorage)** invariato | Sync con Suwayomi library |
| 5 | Auto-update notifiche | **No** in v1 | Polling Suwayomi update events |
| 6 | Direzione lettura | **Default RTL**, override manuale conservato | Detect from genre/title |
| 7 | Source ID | **Hardcoded** in `lib/constants.ts` | Discovery dinamico |
| 8 | Featured Hero | **3 ID Suwayomi hardcoded** (Naruto/One Piece/Vagabond) | Fetch dinamico dei top 3 popular |
| 9 | Base URL | `VITE_SUWAYOMI_URL` env var, default `http://localhost:4567` | Auto-discovery |
| 10 | MangaDex coexistence | **Sostituzione totale**, no dual source | Hybrid (MangaDex + fallback) |

---

## 3. Out of scope (YAGNI)

- Sync libreria con Suwayomi (i `add to library` di Yomi non chiamano Suwayomi)
- Push notifications su nuovi capitoli pubblicati
- Multi-source UI (selettore "Browse from: MangaDex/MangaWorld/Mangapill...")
- Suwayomi auto-update polling
- Download capitoli per offline reading
- Suwayomi behind reverse proxy / HTTPS / autenticazione
- Deploy di Yomi pubblicamente (resta locale, accanto a Suwayomi sul Mac dell'utente)

---

## 4. Architettura

```
┌────────────────────────┐
│   Browser URL bar      │
└──────────┬─────────────┘
           │
┌──────────▼─────────────┐
│   React Router v6      │
└──────────┬─────────────┘
           │
   ┌───────┴────────┐
┌──▼──┐         ┌───▼───┐
│App  │         │Reader │
│Shell│         │Layout │
└──┬──┘         └───┬───┘
   │                │
┌──▼──┐ ┌────┐ ┌────▼────┐
│Home │ │Lib │ │Reader   │
│Det. │ │    │ │Page     │
└──┬──┘ └─┬──┘ └────┬────┘
   │      │         │
   └──┬───┴────┬────┘
      │        │
┌─────▼──┐ ┌───▼────┐
│TanStack│ │Zustand │
│Query   │ │store   │
└─────┬──┘ └────────┘
      │
┌─────▼──────────────────┐
│ services/suwayomi/     │
│   client (GraphQL)     │
│   manga · chapter ·    │
│   mappers · queries    │
└─────┬──────────────────┘
      │ http://localhost:4567/api/graphql
      │ http://localhost:4567/api/v1/manga/...   ← per le immagini
      ▼
┌────────────────────────┐
│  Suwayomi-Server       │
│  (Docker container)    │
│   ┌──────────────────┐ │
│   │ MangaWorld       │ │
│   │ extension        │ │
│   └──────┬───────────┘ │
└──────────┼─────────────┘
           │ scraping HTML
           ▼
   mangaworld.mx (+ mirror)
```

**Yomi parla SOLO con Suwayomi.** Suwayomi gestisce tutto il rapporto con mangaworld (scraping, rotazione domini, caching, immagini). Yomi non sa niente di mangaworld direttamente.

---

## 5. Stack

| Layer | Cambia | Note |
|---|---|---|
| Vite + React + TS + Tailwind + Framer Motion + lucide-react | NO | Identico |
| TanStack Query | NO | Identico, cambia solo `queryFn` |
| Zustand stores (UI + library) | NO | Identico |
| React Router | NO | Identico, le route `/manga/:id` accettano IDs numerici Suwayomi |
| `services/mangadex/*` | RIMOSSO | Insieme ai test relativi |
| `services/suwayomi/*` | NUOVO | GraphQL client + queries + mappers |
| `graphql-request` | NUOVO | ~5KB, dipendenza minima |

Niente codegen GraphQL: i tipi Suwayomi-side li scrivo a mano in `services/suwayomi/types.ts` data la superficie limitata (~6 query/mutation totali).

---

## 6. Struttura cartelle (delta)

```
src/services/
├─ mangadex/                     ← RIMOSSO
│  ├─ client.ts
│  ├─ types.ts
│  ├─ cover.ts
│  ├─ mappers.ts
│  ├─ manga.ts
│  ├─ chapter.ts
│  ├─ tags.ts
│  ├─ index.ts
│  └─ __tests__/
│
└─ suwayomi/                     ← NUOVO
   ├─ client.ts                  // GraphQL request wrapper
   ├─ queries.ts                 // query/mutation strings
   ├─ types.ts                   // GraphQL response types (subset)
   ├─ mappers.ts                 // SuwayomiManga → Manga, ecc.
   ├─ manga.ts                   // listTrending, getManga, searchManga, listManga
   ├─ chapter.ts                 // listChapters, getChapterPages, listNewReleases
   ├─ index.ts                   // barrel
   └─ __tests__/
      ├─ mappers.test.ts
      └─ image-url.test.ts
```

```
src/lib/constants.ts             ← MODIFICATO
   - MANGADEX_API
   - MANGADEX_UPLOADS
   - COVER_SIZES
   + SUWAYOMI_BASE_URL  (da env var)
   + MANGAWORLD_SOURCE_ID (string hash)
```

```
src/data/featuredHero.ts         ← MODIFICATO (ID Suwayomi)
src/types/manga.ts               ← MODIFICATO (vedi §7)
src/components/ui/CoverImage.tsx ← MODIFICATO (URL diretta)
src/hooks/useReadingDirection.ts ← MODIFICATO (default RTL)
src/pages/HomePage.tsx           ← MODIFICATO (rimossa stat "opere", featured fallback)
src/components/home/HeroMeta.tsx ← MODIFICATO (label statiche)
src/components/home/Hero.tsx     ← MODIFICATO (CoverImage prop)
src/components/home/TrendingCard.tsx ← MODIFICATO (rimossa rating)
```

Tutto il resto invariato.

---

## 7. Domain model: differenze

`src/types/manga.ts` viene aggiornato. Differenze rispetto alla v1 MangaDex:

```diff
 export interface Manga {
-  id: string;                       // UUID v4 MangaDex
+  id: number;                       // ID interno Suwayomi (numerico)
   title: string;
   jp: string;
   altTitles: string[];
   author: string;
   artist: string;
   year: number | null;
   status: MangaStatus;
   contentRating: ContentRating;
-  originalLanguage: string;         // 'ja' | 'ko' | 'zh' | ...
+  // originalLanguage rimosso (Suwayomi non lo espone)
   genres: string[];
   syn: string;
-  coverFile: string | null;         // filename relativo
+  thumbnailUrl: string | null;      // URL completo (proxy Suwayomi)
-  ratingScore: number | null;
-  followedCount: number | null;
+  // ratingScore, followedCount rimossi (non disponibili)
+  sourceId: string;                 // Suwayomi source ID (per future estensioni)
+  realUrl: string | null;           // URL originale mangaworld (se serve open-in-browser)
 }

 export interface Chapter {
-  id: string;                       // UUID
+  id: number;                       // numerico Suwayomi
   mangaId: string → number;         // numerico
   number: string;                   // chapterNumber serializzato
   title: string | null;
   volume: string | null;
   publishAt: string;                // uploadDate ISO da Suwayomi
   pages: number | null;
   language: 'it';
+  sourceOrder: number;              // indice 0-based per costruire URL pagina
+  isRead: boolean;                  // info Suwayomi-side; lo ignoriamo (usiamo solo localStorage)
 }

 export interface ChapterPages {
-  chapterId: string → number;
   baseUrl: string;
-  hash: string;                     // MangaDex-specific
-  files: string[];
-  dataSaverFiles: string[];
+  urls: string[];                   // array completo URL già costruito (proxy Suwayomi)
+  count: number;
 }
```

**Conseguenze per la UI**:

- `CoverImage` non costruisce più URL via `coverUrlFor(manga, size)`. Riceve direttamente `manga.thumbnailUrl`. La prop `size` resta ma diventa un hint visuale (`sm/md/lg/xl`) non più legato a query string. Viene rimossa.
- Routes `/manga/:id` continuano a funzionare: `useParams<{ id: string }>()` ora parsa la string a number con `parseInt(id, 10)`. Aggiungo helper `useNumericParam(name)` in `lib/`.
- `TrendingCard` rimuove la stat "★ rating" — sostituita semplicemente da "genere primario" su una riga.
- `Hero` rimuove la stat "2,847 opere" — sostituita con "Catalogo MangaWorld" (testo statico).

---

## 8. Service layer (Suwayomi GraphQL)

### 8.1 Endpoint Suwayomi usati

Tutti via `POST http://localhost:4567/api/graphql`. Esempi delle operations principali:

```graphql
# Discovery iniziale (eseguita una sola volta in dev per trovare ID di MangaWorld;
# poi hardcoded in lib/constants.ts)
query Sources {
  sources { nodes { id name lang } }
}

# Popular per home/hero
query Popular($source: LongString!, $page: Int!) {
  fetchSourceManga(input: { source: $source, type: POPULAR, page: $page }) {
    mangas { id title thumbnailUrl realUrl description genre author artist status }
    hasNextPage
  }
}

# Latest per shelf novità
query Latest($source: LongString!, $page: Int!) {
  fetchSourceManga(input: { source: $source, type: LATEST, page: $page }) { ... }
}

# Search
query Search($source: LongString!, $query: String!, $page: Int!) {
  fetchSourceManga(input: { source: $source, type: SEARCH, query: $query, page: $page }) { ... }
}

# Single manga (può richiedere mutation fetchManga prima per popolare dati dal source)
query Manga($id: Int!) {
  manga(id: $id) {
    id title thumbnailUrl realUrl description genre author artist status
    chaptersCount sourceId
  }
}

mutation FetchManga($id: Int!) {
  fetchManga(input: { id: $id }) { manga { id title ... } }
}

# Chapters
query Chapters($mangaId: Int!) {
  chapters(filter: { mangaId: { equalTo: $mangaId } }, orderBy: SOURCE_ORDER) {
    nodes { id name chapterNumber sourceOrder uploadDate pageCount }
  }
}

mutation FetchChapters($mangaId: Int!) {
  fetchChapters(input: { mangaId: $mangaId }) { chapters { id ... } }
}

# Pages
mutation FetchChapterPages($chapterId: Int!) {
  fetchChapterPages(input: { chapterId: $chapterId }) { pages }
}
```

**Lazy fetch pattern**: Suwayomi non scrape proattivamente — chiamare `manga(id)` su un manga mai visto restituisce shape vuoto. Il pattern corretto è:

```ts
async function getManga(id: number): Promise<Manga> {
  // 1. Try query first
  let result = await client.request(MANGA_QUERY, { id });
  // 2. If empty/stale, force a fetch from source
  if (!result.manga.title || !result.manga.description) {
    await client.request(FETCH_MANGA_MUTATION, { id });
    result = await client.request(MANGA_QUERY, { id });
  }
  return mapManga(result.manga);
}
```

Stessa logica per `getChapters`. La mutation `fetchChapterPages` invece va sempre eseguita perché è quella che restituisce il count delle pagine.

### 8.2 Image URL strategy (reader)

Suwayomi serve le immagini come **proxy** dal proprio server. Le URL si costruiscono così:

```ts
const url = `${SUWAYOMI_BASE_URL}/api/v1/manga/${mangaId}/chapter/${chapterIdx}/page/${pageNum}`;
```

dove:
- `mangaId` = ID numerico Suwayomi del manga
- `chapterIdx` = `chapter.sourceOrder` (indice 0-based del capitolo nella lista del source, NON il chapter number)
- `pageNum` = indice 0-based della pagina (0..count-1)

**Flusso reader**:
1. `useChapterPages(chapterId)` chiama `fetchChapterPages` mutation → ottiene `count` (numero pagine)
2. Costruisce array URLs `[0..count-1].map(i => buildPageUrl(mangaId, sourceOrder, i))`
3. Reader renderizza `<img src={urls[currentIdx]}>` invariato
4. Suwayomi internamente: alla prima richiesta scarica immagine da mangaworld, la cacha localmente, poi la serve. Hit successive sono istantanee.

**Thumbnails (PagesStrip)**: stesse URL ma renderizzate a 38×54px. Banda non ottimale (immagini full-res scalate dal browser) ma il numero di pagine per capitolo è limitato (~20-40), accettabile in v1. *Future-work fuori da questo scope*: aggiungere thumbnail-on-demand quando/se Suwayomi esporrà parametri di resize URL.

### 8.3 Caching TanStack Query

Stesse chiavi e durate della v1, immutate:

| Chiave | staleTime | gcTime |
|---|---|---|
| `['manga', id]` | 60 min | 24 h |
| `['catalog', filters]` | 30 min | 24 h |
| `['chapters', mangaId]` | 5 min | 1 h |
| `['chapter-pages', chapterId]` | 5 min | 30 min |
| `['trending']` | 1 h | 24 h |
| `['new-releases']` | 5 min | 1 h |
| `['search', q]` | 30 s | 5 min |

Suwayomi ha già il proprio caching interno; il caching TanStack Query in Yomi è puro caching client-side per evitare round-trip al backend.

---

## 9. Reading direction

`useReadingDirection(manga)` semplificato:

```ts
export function useReadingDirection(_manga: Pick<Manga, ...> | undefined): ReadingDirection {
  const override = useUiStore((s) => s.readerDirectionOverride);
  if (override) return override;
  // MangaWorld ospita ~95% manga giapponesi: default RTL.
  // L'utente cambia manualmente per i rari manhwa/manhua via DirectionToggle.
  return 'rtl';
}
```

Il parametro `manga` resta in firma per compatibilità futura (se mai useremo logica più sofisticata).

---

## 10. Migration plan & cleanup

**Cancellazioni**:
- `src/services/mangadex/` (intera cartella)
- `src/services/mangadex/__tests__/` (~22 test)
- riferimenti a MangaDex in `src/lib/constants.ts`

**Modifiche**:
- `src/types/manga.ts` (vedi §7)
- `src/data/featuredHero.ts` — sostituisco i 3 UUID MangaDex con i 3 ID Suwayomi numerici di Naruto/One Piece/Vagabond. Una volta scoperti via `Sources` query in dev, hardcoded.
- `src/components/ui/CoverImage.tsx` — semplifico: usa `manga.thumbnailUrl` direttamente, niente più `buildCoverUrl`.
- `src/hooks/useReadingDirection.ts` — vedi §9.
- `src/pages/HomePage.tsx`, `Hero.tsx`, `HeroMeta.tsx`, `TrendingCard.tsx` — rimuovi stats MangaDex-specifiche, sostituisci con label statiche o equivalenti.
- `src/lib/constants.ts` — aggiungi `SUWAYOMI_BASE_URL`, `MANGAWORLD_SOURCE_ID`.
- `src/store/libraryStore.ts` — bump persist `version: 1` → `version: 2`, aggiunta `migrate(persistedState, oldVersion)` che ritorna `{ savedIds: [], progress: {} }` quando `oldVersion < 2`. Ragione: gli UUID MangaDex salvati in v1 non risolvono più nulla con Suwayomi → libreria viene azzerata one-shot al primo avvio post-migrazione (vedi §12).

**Aggiunte**:
- `src/services/suwayomi/{client,queries,types,mappers,manga,chapter,index}.ts` (vedi §6)
- Test ~15 nuovi sui mappers Suwayomi (lazy fetch, URL building, fallback IT, edge case)

**Dipendenze**:
- Aggiunto: `graphql-request` (~5KB)
- Rimosso: niente (MangaDex usava `fetch()` nativo)

**Configuration**:
- `.env.example` (nuovo): `VITE_SUWAYOMI_URL=http://localhost:4567`
- `.gitignore` aggiunge `.env.local`

---

## 11. Acceptance criteria

L'implementazione è considerata completa quando:

1. ✅ Suwayomi running su `localhost:4567` con extension MangaWorld installata (prerequisito setup, già fatto)
2. ✅ `npm run dev` di Yomi parte senza errori, app si carica
3. ✅ Home mostra:
   - Hero con 3 cover reali (Naruto/One Piece/Vagabond, fallback su top trending)
   - "Tendenze" con top 5 popular da MangaWorld
   - "Novità" con ultimi 6 capitoli dalla source
   - Stats hero adattate (no "rating", "opere": testo statico)
4. ✅ ⌘K aprisearch: digitare "naruto" mostra Naruto
5. ✅ Click su Naruto → detail page con sinossi italiana, ~700 capitoli IT in lista
6. ✅ "Aggiungi alla libreria" persiste in localStorage Yomi
7. ✅ Click capitolo 1 → reader si apre, prima pagina reale carica entro 2s
8. ✅ Page-turn fluido (Suwayomi cacha le immagini → seconda lettura è istantanea)
9. ✅ Edge zones, frecce, swipe, zoom, focus, fullscreen funzionano (invariati)
10. ✅ Thumbnails strip mostra immagini reali
11. ✅ Direzione default RTL, override manuale persiste in localStorage
12. ✅ Refresh sul reader preserva `?page=N`
13. ✅ Stop e restart del container Suwayomi → Yomi mostra error states puliti, retry funziona
14. ✅ Niente `console.error` durante uso normale
15. ✅ ESLint, tsc, build, test tutti puliti
16. ✅ Niente residui MangaDex: `git grep -i mangadex src/` deve essere vuoto

---

## 12. Rischi noti & mitigazioni

| Rischio | Mitigazione |
|---|---|
| Suwayomi non running quando l'utente apre Yomi | Error state Yomi-styled "Suwayomi non raggiungibile su :4567 — verifica che il container sia attivo" con bottone retry |
| Schema GraphQL Suwayomi cambia tra versioni | Pin Docker image a tag versione (non `:latest`) appena trovato il tag stabile; documentare versione testata in spec |
| MangaWorld extension cambia ID source | Lo `MANGAWORLD_SOURCE_ID` è una stringa hash. Se cambia, va aggiornato manualmente in `lib/constants.ts`. Sintomo: home vuota, error console "source not found". |
| MangaDex extension viene installata in Suwayomi e fa rumore | Yomi hardcoda il source ID di MangaWorld → query a quell'ID solamente. Le altre source installate sono ignorate da Yomi. |
| Featured Hero ID Suwayomi non valgono più (database Suwayomi reset, o IDs cambiano) | Fallback su top 3 popular se il fetch dei 3 ID specifici fallisce (logic già nel componente HeroCovers, da preservare) |
| Suwayomi pages serving lento la prima volta (download da mangaworld in tempo reale) | Spinner Yomi-styled "Sto recuperando il capitolo…" mostrato fino al `loaded` evento dell'`<img>`. Già implementato. |
| Lazy fetch pattern (manga vuoto al primo accesso) | Service `getManga` controlla shape, fa mutation `fetchManga` se necessario, poi rilegge. Trasparente per il consumer hook. |
| Bookmark `/manga/<UUID>` esistenti dal vecchio Yomi → 404 con Suwayomi | Accettabile: l'utente è solo, questi bookmark non li ha condivisi. La libreria localStorage con UUIDs MangaDex va invalidata via **bump della Zustand persist version** (`yomi:library` da version 1 a version 2 con migration function che azzera `savedIds` e `progress`). Pattern Zustand standard: la migration scatta una volta sola al primo accesso post-migrazione, l'utente si trova libreria vuota e ricomincia. |

---

**Fine spec.**
