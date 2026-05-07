# Yomi · 読み — React Migration & Real Reader Design

**Data:** 2026-05-07
**Stato:** Approvata in brainstorming · pronta per writing-plans
**Scope:** singola spec, singolo ciclo di implementazione

---

## 1. Obiettivo

Migrare l'app `Yomi` (attualmente HTML/CSS/JS vanilla) a uno stack moderno basato su React + Vite + TypeScript + Tailwind + Framer Motion + Lucide, e contestualmente collegarla a `api.mangadex.org` per permettere all'utente di leggere capitoli reali (catalogo italiano).

**L'estetica resta identica**: nessun cambio di palette, font, radius, ombre, layout. Cambia solo la tecnologia sottostante e — unica eccezione visiva — viene rimossa la finta "browser frame" (traffic lights, address bar, tab strip, mirror banner) per rendere Yomi un'app a tutti gli effetti.

---

## 2. Decisioni ferme

| # | Tema | Scelta | Alternativa scartata |
|---|---|---|---|
| 1 | Sorgente dati | **MangaDex public API** (CORS-friendly, italiano supportato) | Scraping di mangaworld.mx (richiederebbe backend); App desktop Tauri/Electron |
| 2 | Routing | **React Router v6** con URL reali | State-based view switching come oggi |
| 3 | Persistenza | **Solo localStorage** (libreria + progressi + tema) | Login MangaDex / sync remoto |
| 4 | Linguaggio | **TypeScript** | JavaScript |
| 5 | Server state | **TanStack Query v5** | Custom `useFetch` + Context |
| 6 | UI state globale | **Zustand** (2 store) | Context + useReducer |
| 7 | Animazioni | **Framer Motion 11** | Solo CSS transitions |
| 8 | Icone | **lucide-react** | Inline SVG come oggi |
| 9 | Cover res | 256.jpg per shelf piccole, 512.jpg per detail/hero | 512.jpg ovunque |
| 10 | Reader | **Route separata** `/reader/:mangaId/:chapterId?page=N` (fullscreen) | Overlay sopra alla detail |
| 11 | Back nel reader | **Torna al detail** (cambio pagina con `replace: true`) | Back fa pagina-per-pagina |
| 12 | Reader thumbnails | **Mini-immagini reali** (data-saver) | Solo numerini |
| 13 | Dark mode | Palette **lacquerware**, via CSS variables in `.dark` selector | Inversione semplice / palette gray-neutra |
| 14 | Browser chrome | **Rimosso** (app full-viewport) | Mantenuto come decorazione |

---

## 3. Out of scope (YAGNI)

- Service Worker / offline mode (solo `<link rel="manifest">` pronto, niente SW)
- Internazionalizzazione (l'app resta italiana)
- Analytics di qualunque tipo
- Login MangaDex / sync server
- Search fuzzy avanzata (Algolia/Typesense) — basta `?title=...` di MangaDex
- Animazioni 3D complesse oltre il `rotateY` 8° già presente
- PWA installabile completa
- Implementazione di un vero ad-blocker funzionante (la card "Privacy & Ads" in sidebar resta come decorazione visiva, con numeri statici)

---

## 4. Architettura

```
        ┌──────────────────────┐
        │   Browser URL bar    │
        └──────────┬───────────┘
                   │
        ┌──────────▼───────────┐
        │   React Router v6    │
        │   (BrowserRouter)    │
        └──────────┬───────────┘
                   │
   ┌───────────────┴───────────────┐
   │                               │
┌──▼─────────────┐         ┌───────▼────────┐
│   AppShell     │         │  ReaderLayout  │
│ (sidebar+main) │         │  (fullscreen)  │
│ + AnimatePres. │         │                │
└──┬─────────────┘         └───────┬────────┘
   │                               │
┌──▼──────┐ ┌──────────┐ ┌─────────▼──────┐
│ HomePage│ │ Library  │ │  ReaderPage    │
│         │ │ DetailPg │ │  (real images) │
└────┬────┘ └─────┬────┘ └────────┬───────┘
     │           │                │
     └─────┬─────┴────────┬───────┘
           │              │
   ┌───────▼─────┐ ┌──────▼────────┐
   │ TanStack    │ │ Zustand store │
   │ Query       │ │ + persist     │
   │ (server)    │ │ (UI/library)  │
   └───────┬─────┘ └───────────────┘
           │
   ┌───────▼─────────────────┐
   │ services/mangadex/      │
   │   client · manga ·      │
   │   chapter · cover · tags│
   └───────┬─────────────────┘
           │
  ┌────────▼─────────────────────┐
  │ api.mangadex.org             │
  │ uploads.mangadex.org (cover) │
  │ {at-home host} (chapter pgs) │
  └──────────────────────────────┘
```

---

## 5. Stack

| Layer | Tecnologia | Versione |
|---|---|---|
| Bundler / dev server | Vite | 5.x |
| Framework | React | 18.x |
| Linguaggio | TypeScript | 5.x (strict) |
| Styling | Tailwind CSS | 3.x (`darkMode: 'class'`) |
| Animazioni | Framer Motion | 11.x |
| Routing | React Router | 6.x |
| Server state | @tanstack/react-query | 5.x |
| UI state | Zustand | 4.x (con `persist` middleware) |
| Icone | lucide-react | latest |
| Font | @fontsource/shippori-mincho, plus-jakarta-sans, noto-serif-jp | offline-friendly |
| Lint | ESLint + @typescript-eslint + eslint-plugin-react | latest |

Niente CSS files custom oltre `src/index.css`, che contiene solo:
- 3 direttive `@tailwind`
- Definizione delle CSS variables nei layer `:root` e `.dark`
- Eventuali `@layer base` per font-face fallback

---

## 6. Struttura cartelle

```
mangaReader/
├─ index.html                                  ← include splash inline + #root
├─ package.json · vite.config.ts · tsconfig.json
├─ tailwind.config.ts · postcss.config.js
├─ public/
│  └─ favicon.svg                              ← kanji 読 vermilion
└─ src/
   ├─ main.tsx                                 ← bootstrap React + QueryClient + Router
   ├─ App.tsx                                  ← <BrowserRouter> + Routes + Providers
   ├─ index.css                                ← UNICO css: @tailwind + CSS vars
   │
   ├─ pages/                                   ← una per route, lazy-loaded
   │  ├─ HomePage.tsx
   │  ├─ LibraryPage.tsx
   │  ├─ MangaDetailPage.tsx
   │  ├─ ReaderPage.tsx
   │  └─ NotFoundPage.tsx
   │
   ├─ components/
   │  ├─ layout/
   │  │  ├─ AppShell.tsx           ← layout sidebar + main + AnimatePresence
   │  │  ├─ ReaderLayout.tsx       ← wrapper full-viewport per ReaderPage
   │  │  ├─ Sidebar.tsx
   │  │  ├─ BottomNav.tsx          ← su mobile sostituisce Sidebar
   │  │  ├─ Logo.tsx
   │  │  ├─ SideNav.tsx
   │  │  ├─ GenrePills.tsx
   │  │  ├─ AdblockCard.tsx        ← decorativo
   │  │  └─ ThemeToggle.tsx
   │  │
   │  ├─ home/
   │  │  ├─ Hero.tsx
   │  │  ├─ HeroCovers.tsx
   │  │  ├─ HeroMeta.tsx
   │  │  ├─ Shelf.tsx              ← layout generico per tutte le shelf
   │  │  ├─ ContinueCard.tsx
   │  │  ├─ TrendingCard.tsx
   │  │  ├─ NewItem.tsx
   │  │  └─ GenreCard.tsx
   │  │
   │  ├─ detail/
   │  │  ├─ DetailHero.tsx
   │  │  ├─ SynopsisBlock.tsx
   │  │  ├─ InfoGrid.tsx
   │  │  ├─ TagRow.tsx
   │  │  ├─ ChapterList.tsx
   │  │  └─ ChapterRow.tsx
   │  │
   │  ├─ reader/
   │  │  ├─ ReaderTopBar.tsx
   │  │  ├─ ReaderPage.tsx         ← <img> + motion.div con page-turn
   │  │  ├─ PageEdge.tsx
   │  │  ├─ ReaderProgress.tsx
   │  │  ├─ PagesStrip.tsx         ← thumbnail vere (data-saver)
   │  │  ├─ ZoomControls.tsx
   │  │  ├─ DirectionToggle.tsx
   │  │  ├─ EndOfChapterPanel.tsx
   │  │  └─ ReaderLoadingState.tsx
   │  │
   │  ├─ search/
   │  │  ├─ SearchOverlay.tsx
   │  │  ├─ SearchBar.tsx
   │  │  └─ SearchResults.tsx
   │  │
   │  ├─ library/
   │  │  ├─ LibraryGrid.tsx
   │  │  ├─ LibraryCard.tsx
   │  │  └─ LibraryToolbar.tsx
   │  │
   │  └─ ui/                       ← primitive senza logica di dominio
   │     ├─ Button.tsx             ← primary | ghost | icon × sm | md | lg
   │     ├─ IconButton.tsx
   │     ├─ Pill.tsx
   │     ├─ Badge.tsx
   │     ├─ CoverImage.tsx         ← smart image, gestisce loading/error/fallback
   │     ├─ Skeleton.tsx
   │     ├─ Toast.tsx              ← provider + useToast
   │     ├─ DropCap.tsx
   │     └─ AnimatedNumber.tsx
   │
   ├─ hooks/
   │  ├─ useManga.ts               ← TanStack Query wrappers
   │  ├─ useMangaCatalog.ts
   │  ├─ useChapters.ts
   │  ├─ useChapterPages.ts
   │  ├─ useSearch.ts              ← debounced 300ms
   │  ├─ useTrending.ts
   │  ├─ useNewReleases.ts
   │  ├─ useTags.ts                ← cache infinita
   │  ├─ useLibrary.ts             ← selettori Zustand
   │  ├─ useReadingProgress.ts     ← debounced 800ms
   │  ├─ useTheme.ts               ← matchMedia + classe 'dark'
   │  ├─ useReadingDirection.ts    ← RTL/LTR auto + override
   │  ├─ useKeyboard.ts            ← hotkey contestuali
   │  ├─ usePrefetchPage.ts        ← <link rel="preload">
   │  ├─ usePrefersReducedMotion.ts
   │  └─ useToast.ts
   │
   ├─ services/
   │  └─ mangadex/
   │     ├─ client.ts              ← fetch wrapper, base URL, headers
   │     ├─ manga.ts               ← getManga, listManga, search
   │     ├─ chapter.ts             ← getChapters, getAtHome
   │     ├─ cover.ts               ← buildCoverUrl(mangaId, file, size)
   │     ├─ tags.ts                ← fetchTags
   │     ├─ types.ts               ← API response types
   │     └─ mappers.ts             ← API → domain
   │
   ├─ store/
   │  ├─ libraryStore.ts           ← Zustand persist (yomi:library)
   │  └─ uiStore.ts                ← Zustand persist parziale (yomi:ui)
   │
   ├─ types/
   │  └─ manga.ts                  ← Manga, Chapter, ChapterPages, ReadingDirection
   │
   ├─ lib/
   │  ├─ cn.ts                     ← classnames helper (clsx + twMerge)
   │  ├─ motion.ts                 ← variants condivise (fadeIn, stagger, pageTurn)
   │  ├─ debounce.ts
   │  └─ constants.ts              ← MANGADEX_BASE, BREAKPOINTS, ecc.
   │
   └─ data/
      └─ featuredHero.ts           ← 3 ID curati per la hero (Vagabond/Berserk/OnePiece)
```

---

## 7. Routing

```tsx
<BrowserRouter>
  <Routes>
    <Route element={<AppShell />}>
      <Route index             element={<HomePage />} />
      <Route path="library"    element={<LibraryPage />} />
      <Route path="manga/:id"  element={<MangaDetailPage />} />
    </Route>

    <Route path="reader/:mangaId/:chapterId" element={<ReaderLayout />} />

    <Route path="*" element={<NotFoundPage />} />
  </Routes>
</BrowserRouter>
```

**Transizioni di route**: `AnimatePresence` wrappa `<Outlet/>` in `AppShell`, key = `location.pathname`. Variants: `fadeUp` (Y +12px → 0, 200ms ease-out alla Yomi).

**Reader come route fullscreen**: `ReaderLayout` non passa per `AppShell`, niente sidebar, occupa tutto il viewport.

**URL del reader**: `/reader/:mangaId/:chapterId?page=N`. Il `page` è gestito via `useSearchParams`. Cambio pagina usa `setSearchParams({ page: N+1 }, { replace: true })` — il back del browser torna al detail, non scorre indietro pagina-per-pagina.

**Search**: resta overlay (non route). Apertura via ⌘K (anche `Ctrl+K`), chiusura via ESC. Stato in `uiStore.searchOpen`.

---

## 8. Data layer (MangaDex)

### 8.1 Endpoint utilizzati

| Per | Endpoint | Filtri principali |
|---|---|---|
| Catalogo | `GET /manga` | `availableTranslatedLanguage[]=it`, `contentRating[]=safe&suggestive&erotica`, `includes[]=cover_art&author&artist`, `limit=20`, `offset=N` |
| Dettaglio | `GET /manga/:id` | `includes[]=cover_art&author&artist` |
| Capitoli | `GET /manga/:id/feed` | `translatedLanguage[]=it`, `order[chapter]=desc`, `limit=100`, paginato |
| Trending | `GET /manga` | `order[followedCount]=desc` + filtri italiani |
| Novità globali | `GET /chapter` | `translatedLanguage[]=it`, `order[publishAt]=desc`, `includes[]=manga`, `limit=20` |
| Search | `GET /manga` | `title=...`, debounced 300ms, `limit=10` |
| Pagine capitolo | `GET /at-home/server/:chapterId` | nessuno — restituisce `{baseUrl, chapter:{hash, data, dataSaver}}` |
| Tag (generi) | `GET /manga/tag` | una sola volta, cache infinita |

### 8.2 URL costruite

- Cover: `https://uploads.mangadex.org/covers/{mangaId}/{coverFile}.{256|512}.jpg`
- Pagina capitolo (alta qualità): `${baseUrl}/data/{hash}/{filename}`
- Pagina capitolo (data-saver, per thumbnail strip): `${baseUrl}/data-saver/{hash}/{filename}`

### 8.3 Domain types (`types/manga.ts`)

```ts
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
export type ContentRating = 'safe' | 'suggestive' | 'erotica';
export type ReadingDirection = 'rtl' | 'ltr';

export interface Manga {
  id: string;
  title: string;            // it se presente, fallback en, fallback ja-romaji
  jp: string;               // titolo originale ja se disponibile
  altTitles: string[];
  author: string;
  artist: string;
  year: number | null;
  status: MangaStatus;
  contentRating: ContentRating;
  originalLanguage: string; // 'ja' | 'ko' | 'zh' — per default direzione
  genres: string[];         // tag names
  syn: string;              // it se presente, fallback en
  coverFile: string | null;
  ratingScore: number | null;     // 0–10
  followedCount: number | null;
}

export interface Chapter {
  id: string;
  mangaId: string;
  number: string;           // '142', '12.5', 'Oneshot'
  title: string | null;
  volume: string | null;
  publishAt: string;        // ISO
  pages: number | null;     // se conosciuto a-priori
  language: 'it';
}

export interface ChapterPages {
  chapterId: string;
  baseUrl: string;
  hash: string;
  files: string[];           // alta qualità
  dataSaverFiles: string[];  // compressa
}
```

### 8.4 Caching (TanStack Query)

```ts
const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false, staleTime: 60_000 },
  },
});
```

| Query key | staleTime | gcTime |
|---|---|---|
| `['manga', id]` | 60 min | 24 h |
| `['catalog', filters]` | 30 min | 24 h |
| `['chapters', mangaId]` | 5 min | 1 h |
| `['chapter-pages', chapterId]` | 5 min | 30 min |
| `['trending']` | 1 h | 24 h |
| `['new-releases']` | 5 min | 1 h |
| `['search', q]` | 30 s | 5 min |
| `['tags']` | Infinity | Infinity |

### 8.5 Mappers

`services/mangadex/mappers.ts` espone `mapManga(api)`, `mapChapter(api)`, `mapChapterPages(api)` che convertono dalla risposta MangaDex (verbose, con `relationships[]`) al domain type pulito. La logica del fallback titolo/sinossi (it → en → ja-romaji) vive qui.

---

## 9. State management

### 9.1 `libraryStore` (persistito)

```ts
interface LibraryState {
  savedIds: string[];
  progress: Record<string, {
    lastChapterId: string;
    lastPage: number;
    updatedAt: string;       // ISO
  }>;

  toggle(id: string): void;
  isInLibrary(id: string): boolean;
  setProgress(mangaId: string, chapterId: string, page: number): void;
  getProgress(mangaId: string): LibraryState['progress'][string] | null;
  clearProgress(mangaId: string): void;
}
```

Persistito su `localStorage` con key `yomi:library`, version `1`.

### 9.2 `uiStore` (persistenza parziale)

```ts
interface UiState {
  theme: 'system' | 'light' | 'dark';                 // PERSISTED
  readerZoom: number;                                  // PERSISTED, default 1
  readerDirectionOverride: ReadingDirection | null;    // PERSISTED, default null (auto)
  readerFocus: boolean;                                // NOT persisted
  searchOpen: boolean;                                 // NOT persisted
  toast: { id: string; message: string; jp?: string } | null;  // NOT persisted

  setTheme(t: UiState['theme']): void;
  setZoom(delta: number): void;
  setDirectionOverride(d: ReadingDirection | null): void;
  toggleFocus(): void;
  openSearch(): void;
  closeSearch(): void;
  pushToast(message: string, jp?: string): void;
  dismissToast(): void;
}
```

`partialize` esclude `readerFocus`, `searchOpen`, `toast` dalla persistenza. Key `yomi:ui`, version `1`.

---

## 10. Componenti — inventario sintetico

### 10.1 UI primitivi (`components/ui/`)

| Componente | Props chiave | Note |
|---|---|---|
| `Button` | `variant: 'primary' \| 'ghost' \| 'icon'`, `size`, `as?`, `leftIcon?: LucideIcon` | Polimorfico (`as={Link}` ok); spreading di `motion.button` per hover micro-interactions |
| `IconButton` | `icon: LucideIcon`, `label` (per a11y) | Tondo, padding `p-2`, focus ring |
| `Pill` | `tone?: 'default' \| 'vermilion' \| 'matcha'`, `size?` | Per generi, tab attive, source-pill |
| `CoverImage` | `manga: Manga`, `size: 'sm' \| 'md' \| 'lg' \| 'xl'`, `aspectRatio?: '2/3' \| 'square'` | Smart: 256.jpg per `sm/md`, 512 per `lg/xl`. Skeleton shimmer washi mentre carica. Fallback gradient + kanji da `manga.jp[0]` se 404. `loading="lazy"`. |
| `Skeleton` | `className?` | Shimmer beige/sumi. Base per loading state di card. |
| `Toast` | (provider) | Singleton tramite `uiStore.toast`; `<Toast />` montato in `App.tsx`. |
| `DropCap` | `children` | Capolettera vermilion del syn-text. |
| `AnimatedNumber` | `value`, `duration?` | Per il counter "richieste bloccate" decorativo. |

### 10.2 Layout

- `AppShell`: griglia `lg:grid-cols-[280px_1fr]`, sidebar `<aside class="hidden lg:flex">`, mobile `<BottomNav class="lg:hidden">`. `<main>` con `<AnimatePresence>` wrappato sull'`<Outlet/>`.
- `ReaderLayout`: `flex flex-col h-screen w-screen bg-black`. Niente sidebar. Monta `ReaderPage`.
- `Sidebar`: logo + `SideNav` + `GenrePills` + `AdblockCard` + `ThemeToggle` in fondo.
- `BottomNav`: barra fixed bottom su `<lg`, 4 icone Lucide (`Home`, `Library`, `TrendingUp`, `Search`) + hamburger che apre la sidebar come Drawer (Framer Motion slide-in).

### 10.3 Home

- `Hero`: titolo serif animato linea-per-linea, blurb, CTA, meta stats; `HeroCovers` con 3 cover ruotate (animazione di entrata stagger).
  - **CTA principale è dinamica**: se `libraryStore.progress` ha almeno una entry → "Riprendi da [Title] — Cap. N". Se libreria vuota / nessun progresso → "Esplora il catalogo" che scrolla alla prima shelf.
  - **Meta stats** ("2,847 opere"): valore reale dal `meta.total` di `useMangaCatalog()`, animato con `AnimatedNumber` al mount.
- `Shelf`: layout generico `eyebrow + title + (tabs|more) + children`. Riutilizzato per Continue / Trending / New / Genres. Nasconde sé stessa quando non ha contenuti (es. "Stai leggendo" vuota al primo avvio).
- `ContinueCard`, `TrendingCard`, `NewItem`, `GenreCard`: cards specifiche, ognuna ~30 righe.

### 10.4 Detail

- `DetailHero`: cover grande + stamp + JP + title + author + stats card + actions (Continue/Add to library/share/download).
- `SynopsisBlock` con `DropCap` integrato.
- `InfoGrid`: 6 coppie `key/val` in card paper.
- `TagRow`: lista di `Pill` cliccabili (al click → `/?genre=X` filtra catalogo).
- `ChapterList`: scroll virtuale **non necessario** (max ~100 capitoli per richiesta, paginato server-side); semplice `overflow-y-auto`.
- `ChapterRow`: numero + titolo + data + chevron; varianti `current` / `read`.

### 10.5 Reader (deep dive in §11)

### 10.6 Search

- `SearchOverlay`: `motion.div` fixed inset-0 con backdrop-blur. Chiude on click outside / ESC.
- `SearchBar`: input con icona Lucide `Search` e kbd badge.
- `SearchResults`: lista filtrata via `useSearch(query)`. Navigazione tastiera (↑↓/Enter) gestita da `useKeyboard('search')`.

### 10.7 Library

- `LibraryToolbar`: tab "Tutte / In corso / Completate / Da leggere" + sort.
- `LibraryGrid`: 5 colonne lg, 3 md, 2 sm. Stagger fade-in.
- `LibraryCard`: cover + status badge + progress bar + title + meta.

---

## 11. Reader — deep dive

### 11.1 Anatomia

```
ReaderLayout (h-screen w-screen bg-black)
├─ ReaderTopBar      sticky top-0, fade y:-100% in focus
│   close · ReaderInfo · ZoomControls · DirectionToggle · FocusToggle · FullscreenToggle
├─ ReaderStage       flex-1 grid place-items-center relative
│   ├─ PageEdge.left (前)   click zone w-[18%] sm:w-[24%]
│   ├─ AnimatePresence custom={direction} mode="wait">
│   │   └─ ReaderPage  motion.div con scale={zoom} + page-turn variants
│   └─ PageEdge.right (次)
└─ ReaderBottomBar   sticky bottom-0, fade y:+100% in focus
    ReaderProgress (rp-track + rp-fill + 頁 indicator) + PagesStrip
```

### 11.2 Page-turn animation

```ts
// lib/motion.ts
export const pageTurnVariants = {
  enter: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? 60 : -60,
    rotateY: dir === 'rtl' ? 8 : -8,
    opacity: 0,
    filter: 'brightness(0.85)',
  }),
  center: {
    x: 0, rotateY: 0, opacity: 1, filter: 'brightness(1)',
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
  },
  exit: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? -80 : 80,
    rotateY: dir === 'rtl' ? -12 : 12,
    opacity: 0,
    filter: 'brightness(0.7)',
    transition: { duration: 0.4 },
  }),
};
```

`prefers-reduced-motion`: fallback a semplice crossfade (opacity-only, 200ms).

### 11.3 Direzione lettura

`useReadingDirection(manga)`:
1. Se `uiStore.readerDirectionOverride !== null` → usa quello
2. Altrimenti deriva da `manga.originalLanguage`: `'ja'` → `rtl`; `'ko'` o `'zh'` o altro → `ltr`

`DirectionToggle` cicla `auto → rtl → ltr → auto` (icone Lucide `BookOpenText`, etichetta italiana sotto).

Edge zones e tasti freccia rispettano la direzione: in RTL `←` avanza, `→` indietreggia; viceversa in LTR.

### 11.4 Prefetch

`usePrefetchPage(urls, idx, ahead = 2)`:
- Crea `<link rel="preload" as="image" href={urls[idx+1..idx+ahead]}>`
- Cleanup via `useEffect` return → rimuove i link al cambio di idx
- Su mobile (`max-width: 640px`) `ahead = 1` per risparmiare banda

### 11.5 Reading progress

`useReadingProgress(mangaId)`:
- Su mount: legge `progress[mangaId]` dallo store (per il "Riprendi" della detail page)
- `save(chapterId, page)` → `setTimeout(800ms)` debounced, poi `libraryStore.setProgress(...)`
- Su unmount: flush immediato dell'ultimo pending

### 11.6 Inizio / fine capitolo

- Pagina 0: edge "previous" disabilitato (`opacity-40`, `cursor-default`)
- Ultima pagina, pressione "next": invece di no-op, monta `EndOfChapterPanel`:
  ```
  ┌─────────────────────────────────────┐
  │           完                        │
  │  Hai finito il capitolo 142        │
  │                                     │
  │  [Capitolo successivo →]           │
  │  [Torna al manga]                  │
  └─────────────────────────────────────┘
  ```
- Se non c'è capitolo successivo (è l'ultimo pubblicato): mostra "Sei in pari" invece di "Capitolo successivo".

### 11.7 Loading & error states

| Stato | UI |
|---|---|
| `at-home` in flight | Centro stage: kanji 読 vermilion con `motion.scale: [1, 1.1, 1]` infinite + label "Sto recuperando il capitolo…" |
| Pagina singola in caricamento | Skeleton paper-warm con kanji 頁 sottilmente pulsante |
| Pagina singola fail (404 / network) | Card paper-warm centrata: kanji 失 + "Pagina non disponibile" + bottone "ricarica" che invalida `['chapter-pages', id]` |
| Capitolo intero introvabile | `<NotFoundPage />` Yomi-styled con kanji 無 |
| 429 rate limit | Toast "MangaDex chiede di rallentare un attimo…" + retry automatico via TanStack Query `Retry-After` |

### 11.8 Pages strip (thumbnails reali)

`PagesStrip` è una `<div>` orizzontalmente scrollabile con scroll-snap. Ogni `<button>`:
- Larghezza 38px, altezza 54px, border-radius 4px
- Sfondo: l'immagine `dataSaverFiles[i]` (compressa, ~50KB) con `object-fit: cover`
- Numero pagina sovrapposto in `text-xs text-paper bg-black/50` in basso a destra
- Stati: `current` (ring-2 ring-vermilion), `read` (overlay nero 40%), `unread` (default)
- Click → `setSearchParams({ page: i+1 })`
- Lazy-load: `loading="lazy"` + Intersection Observer per evitare di caricare 24 thumb subito; carica solo quelle nel viewport della strip + 3 di buffer

### 11.9 Touch / swipe (mobile)

`motion.div` della pagina ha `drag="x"` + `dragConstraints={{ left: 0, right: 0 }}` + `dragElastic={0.4}`. Su `onDragEnd`: se `info.offset.x` supera `±30%` della larghezza → trigger next/prev (rispettando direzione). Altrimenti snap-back.

### 11.10 Keyboard

```
ESC          → navigate(-1) (di solito al detail)
←  / Space   → next page (in RTL)  /  prev page (in LTR)
→  / Backsp. → prev page (in RTL)  /  next page (in LTR)
F            → toggle focus
+ / -        → zoom in/out
0            → reset zoom a 1
ArrowUp/Down → scroll vertically (per pagine alte / mobile)
```

---

## 12. Theme (dark mode)

### 12.1 Palette

| Token | Light | Dark | Note |
|---|---|---|---|
| `bg` | `#F4ECE0` washi | `#14110D` sumi-lacca | sfondo principale |
| `surface-1` | `#FAF6F0` paper | `#1F1B16` | cards |
| `surface-2` | `#F8F1E2` warm | `#2A2520` | varianti |
| `text-primary` | `#1A1814` sumi | `#F4ECE0` washi | inversione di ruolo |
| `text-secondary` | `#5C544A` | `#B8AC97` | |
| `text-tertiary` | `#8A7F6F` | `#7A7165` | |
| `vermilion` | `#D2451E` | `#E76A3F` | accent caldo, leggermente più chiaro su dark |
| `gold` | `#C9A961` | `#D9B872` | |
| `matcha` | `#6B8E6F` | `#88B08C` | |
| `border` | `rgb(26 24 20 / 0.08)` | `rgb(244 236 224 / 0.08)` | |

### 12.2 Strategia: CSS variables + Tailwind opacity

`src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --bg: 244 236 224;
    --surface-1: 250 246 240;
    --surface-2: 248 241 226;
    --text-primary: 26 24 20;
    --text-secondary: 92 84 74;
    --text-tertiary: 138 127 111;
    --vermilion: 210 69 30;
    --gold: 201 169 97;
    --matcha: 107 142 111;
  }
  .dark {
    --bg: 20 17 13;
    --surface-1: 31 27 22;
    --surface-2: 42 37 32;
    --text-primary: 244 236 224;
    --text-secondary: 184 172 151;
    --text-tertiary: 122 113 101;
    --vermilion: 231 106 63;
    --gold: 217 184 114;
    --matcha: 136 176 140;
  }
  body { @apply bg-bg text-text-primary font-sans antialiased; }
}
```

`tailwind.config.ts`:
```ts
darkMode: 'class',
theme: {
  extend: {
    colors: {
      bg:               'rgb(var(--bg) / <alpha-value>)',
      'surface-1':      'rgb(var(--surface-1) / <alpha-value>)',
      'surface-2':      'rgb(var(--surface-2) / <alpha-value>)',
      'text-primary':   'rgb(var(--text-primary) / <alpha-value>)',
      'text-secondary': 'rgb(var(--text-secondary) / <alpha-value>)',
      'text-tertiary':  'rgb(var(--text-tertiary) / <alpha-value>)',
      vermilion:        'rgb(var(--vermilion) / <alpha-value>)',
      gold:             'rgb(var(--gold) / <alpha-value>)',
      matcha:           'rgb(var(--matcha) / <alpha-value>)',
    },
    fontFamily: {
      serif: ['"Shippori Mincho"', '"Noto Serif JP"', 'serif'],
      sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      jp:    ['"Noto Serif JP"', '"Shippori Mincho"', 'serif'],
      mono:  ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
    },
    borderRadius: { '2xl': '20px', '3xl': '24px', '4xl': '32px', '5xl': '44px' },
  },
},
```

→ Si scrive `bg-surface-1` UNA SOLA VOLTA, niente `dark:bg-...` raddoppiato. Solo dove serve un'override esplicita (alcune ombre più sottili in dark) si usano i prefissi `dark:`.

### 12.3 ThemeToggle

`IconButton` in fondo alla `Sidebar` che cicla `system → light → dark → system`. Icone Lucide: `Monitor / Sun / Moon`. Su `system` ascolta `matchMedia('(prefers-color-scheme: dark)')` e applica/rimuove `.dark` su `<html>` reattivamente.

---

## 13. Responsive strategy

| BP | Width | Sidebar | Trending | Library | Hero | Continue |
|---|---|---|---|---|---|---|
| default | <640 | BottomNav fixed | 2 col | 2 col | stacked | 1 col |
| `sm` | ≥640 | BottomNav | 3 col | 3 col | stacked | 1 col |
| `md` | ≥768 | hamburger Drawer | 4 col | 4 col | side-by-side | 2 col |
| `lg` | ≥1024 | fissa 240px | 5 col | 5 col | side-by-side | 2 col |
| `xl` | ≥1280 | fissa 280px | 5 col | 5 col | side-by-side | 2 col |

Reader:
- `<sm`: stage `90vh`, edge zones `24%`, swipe abilitato, `prefetch ahead = 1`
- `≥md`: stage `86vh`, edge zones `18%`, prefetch `ahead = 2`

`AdblockCard`: nascosta `<lg` (`hidden lg:block`), troppo verbose per mobile.

---

## 14. Accessibility

- HTML semantico: `<nav>`, `<main>`, `<article>`, `<header>`, `<footer>`
- `aria-label` obbligatoria su `IconButton`
- Focus ring uniforme: `focus-visible:ring-2 ring-vermilion ring-offset-2 ring-offset-bg`
- `prefers-reduced-motion`: gestito da Framer Motion + `usePrefersReducedMotion()` per page-turn → crossfade
- Tab order corretto su chapter list, library grid, reader controls
- Skip-link "Vai al contenuto" all'inizio di `AppShell`
- Reader: live region `aria-live="polite"` per annunciare "Pagina N di M" al cambio
- Contrasto AA garantito su entrambi i temi (verificato sui token)

---

## 15. Error handling

### 15.1 Error boundaries

- Top-level `<ErrorBoundary>` in `App.tsx` con fallback Yomi-styled (kanji 失 + "Qualcosa è andato storto" + bottone "ricarica")
- Per-route boundary su ogni `pages/*.tsx` — un crash su `MangaDetailPage` non porta giù tutto

### 15.2 Network / API

- Retry 2× con backoff esponenziale (default TanStack Query)
- `429`: rispetta `Retry-After`, mostra toast "MangaDex chiede di rallentare un attimo…"
- `404` su singolo manga: `MangaDetailPage` mostra "Manga non trovato" + link a home
- Network offline: `useNetworkState` mostra banner sticky in alto "Sei offline. Le copertine già caricate sono ancora visibili."

### 15.3 Image errors

- `CoverImage`: on error → swap a fallback gradient + kanji da `manga.jp[0]` (replica del comportamento attuale)
- Pagina del reader: come §11.7 — card con kanji 失 e bottone ricarica

---

## 16. Performance

- **Code splitting**: `pages/*` lazy-loaded via `React.lazy` + `<Suspense fallback={<Skeleton />}>` → bundle iniziale <150KB gzipped (target)
- **Reader chunk separato**: il più pesante (Framer Motion + image prefetch logic) caricato solo all'apertura di `/reader`
- **Image lazy loading**: `<img loading="lazy">` su tutte le copertine non in viewport
- **Intersection Observer** per `PagesStrip`: carica solo le thumbnail visibili + 3 di buffer
- **Prefetch capitolo successivo** in `MangaDetailPage`: quando l'utente è sulla detail, fa un prefetch in background del feed capitoli (TanStack Query `prefetchQuery`)
- **Font loading**: `font-display: swap` via `@fontsource`, fallback istantaneo a system serif/sans

---

## 17. Splash iniziale

Per evitare il flash bianco prima dell'idratazione React, `index.html` contiene **due cose inline**, in quest'ordine di esecuzione:

**1. Script che applica subito il tema** (legge localStorage prima di qualsiasi paint):
```html
<script>
  try {
    const ui = JSON.parse(localStorage.getItem('yomi:ui') || '{}');
    const theme = ui?.state?.theme ?? 'system';
    const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
    if (theme === 'dark' || (theme === 'system' && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch {}
</script>
```

**2. Splash con `<style>` inline** che reagisce alla classe `.dark` già applicata sopra:
```html
<style>
  #splash { position: fixed; inset: 0; display: grid; place-items: center;
            background: #F4ECE0; transition: opacity .4s ease; z-index: 9999; }
  .dark #splash { background: #14110D; }
  #splash > div { width: 60px; height: 60px; background: #D2451E; border-radius: 14px;
                  display: grid; place-items: center; transform: rotate(-2deg);
                  box-shadow: 0 8px 22px -10px rgba(210,69,30,.6); }
  #splash span { font-family: 'Noto Serif JP', serif; color: #FBF4E6;
                 font-size: 28px; font-weight: 700; }
</style>
<div id="splash"><div><span>読</span></div></div>
```

**Rimozione**: `main.tsx` dopo `createRoot().render()` esegue `requestAnimationFrame(() => splash.style.opacity = '0'); setTimeout(() => splash.remove(), 400)`.

---

## 18. Acceptance criteria

L'app è considerata completa quando:

1. ✅ `npm run dev` parte e l'app si carica in <2s su rete locale
2. ✅ La home mostra:
   - Hero con 3 cover reali da MangaDex (Vagabond/Berserk/One Piece se disponibili in italiano, altrimenti i top 3 trending italiani)
   - "Stai leggendo": opere effettivamente in `libraryStore.progress` con progress > 0 e < 1 (vuoto al primo avvio, popolato dopo aver letto qualcosa)
   - "Tendenze": top 5 da `useTrending()`
   - "Novità": ultimi 6 capitoli italiani da `useNewReleases()`
   - "Generi": 6 cards genere (statiche, link a catalogo filtrato)
3. ✅ Search ⌘K filtra il catalogo in tempo reale (debounced 300ms), mostra cover + titolo + autore + genere
4. ✅ Click su una cover qualsiasi → `/manga/:id` con dati reali dal MangaDex
5. ✅ Detail mostra titolo it+jp, autore, sinossi italiana (fallback en), 6 stat, generi, **lista capitoli reali** in italiano dal feed MangaDex
6. ✅ "Aggiungi alla libreria" persiste e si vede in `/library`
7. ✅ Click su un capitolo → `/reader/:mangaId/:chapterId?page=1`
8. ✅ Il reader scarica le pagine reali via `at-home/server`, mostra l'immagine prima entro 1.5s su rete decente
9. ✅ Page-turn fluido (no jank percettibile) grazie al prefetch
10. ✅ Edge zones, tasti freccia, swipe mobile, zoom, focus, fullscreen funzionano tutti
11. ✅ Thumbnails reali nella strip in basso
12. ✅ Direzione RTL automatica per manga `originalLanguage === 'ja'`, LTR per `'ko'/'zh'`, override manuale possibile
13. ✅ Refresh sulla pagina del reader mantiene la posizione (`?page=N`)
14. ✅ Dark mode toggle (`Monitor / Sun / Moon`) funziona, default a system, persistito
15. ✅ Tutti i breakpoint (`sm/md/lg/xl`) renderizzano senza overflow / glitch
16. ✅ Lighthouse a11y ≥ 95
17. ✅ Lighthouse performance ≥ 85 in modalità mobile (target — non bloccante)
18. ✅ Niente `console.error` / warning in console durante il flusso normale di lettura
19. ✅ ESLint / TypeScript pass senza errori
20. ✅ Niente `styles.css` legacy; solo `index.css` con direttive Tailwind + CSS variables

---

## 19. Rischi noti & mitigazioni

| Rischio | Mitigazione |
|---|---|
| MangaDex ratelimita aggressivamente in alcune fasce orarie | Retry con `Retry-After`, toast user-friendly, caching aggressivo via TanStack Query |
| Alcuni manga non hanno traduzioni italiane recenti | Filtro `availableTranslatedLanguage[]=it` lato richiesta; se la libreria utente ha un manga senza chapter italiani, mostriamo placeholder "Nessun capitolo disponibile in italiano" |
| Il `baseUrl` di `at-home` scade durante una lunga sessione di lettura | TanStack Query `staleTime: 5min` + retry automatico in caso di 403/404 sull'immagine |
| Cover di alcuni manga 404 (file rinominati) | `CoverImage` cade su fallback gradient + kanji, nessuna rottura visiva |
| MangaDex CORS policy cambia | Tenere il `services/mangadex/client.ts` come unico punto di contatto — facile pivot in futuro |
| Bundle iniziale troppo pesante | Code splitting per route, lazy load del reader chunk |

---

## 20. File legacy da rimuovere

Quando l'app React funziona end-to-end:
- `index.html` (root, sostituito da quello di Vite in `mangaReader/`)
- `styles.css` (62k, sostituito da Tailwind + `index.css` di ~50 righe)
- `app.js` (34k, sostituito da componenti React + hooks)

Conservare i tre file solo se il piano di implementazione decide di tenerli come riferimento durante la conversione; ma allo stato finale del lavoro, la directory deve contenere SOLO la nuova app React.

---

**Fine spec.**
