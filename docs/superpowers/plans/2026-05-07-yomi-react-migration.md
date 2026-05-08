# Yomi · React Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrare l'app Yomi (HTML/CSS/JS vanilla) a React + Vite + TypeScript + Tailwind + Framer Motion + lucide-react, integrandola con `api.mangadex.org` per leggere capitoli reali in italiano. Preservare al 100% l'estetica visiva esistente (washi+vermilion); rimuovere solo la finta browser frame.

**Architecture:** SPA Vite con due layout (AppShell con sidebar / ReaderLayout fullscreen) gestiti da React Router v6. Server-state via TanStack Query, UI-state via 2 store Zustand persistiti su localStorage. Tutti gli stili in classi Tailwind, palette via CSS variables per dark mode senza raddoppiare le utility. Animazioni con Framer Motion (fade-in al mount, page-turn nel reader).

**Tech Stack:** React 18 · Vite 5 · TypeScript 5 (strict) · Tailwind 3 (`darkMode:'class'`) · Framer Motion 11 · React Router 6 · TanStack Query 5 · Zustand 4 + persist · lucide-react · @fontsource (Shippori Mincho, Plus Jakarta Sans, Noto Serif JP, JetBrains Mono) · Vitest per unit-test di pure functions

**Spec di riferimento:** `docs/superpowers/specs/2026-05-07-yomi-react-migration-design.md`

---

## Strategia di migrazione

I file vanilla (`index.html`, `styles.css`, `app.js`) vengono **spostati in `legacy/`** all'inizio (Task 1) per:
- avere la visual reference durante la migrazione (apri `legacy/index.html` in browser per vedere il target estetico)
- liberare la root per Vite

Alla fine (Task 33) la cartella `legacy/` viene cancellata.

**Struttura finale**:
```
mangaReader/
├─ index.html · vite.config.ts · tsconfig.json · package.json
├─ tailwind.config.ts · postcss.config.js · .eslintrc.cjs
├─ public/favicon.svg
├─ src/                                     ← l'app, struttura come da spec §6
└─ docs/                                    ← spec + plan
```

## File map (riferimento spec §6)

Il piano crea i file nell'ordine: **types → services → store → lib → hooks → ui primitives → layout → routing → pages (home → detail → search → library → reader)**. Ogni file ha una sola responsabilità (vedi spec §6 per il dettaglio).

## Convenzioni di verifica

Per ogni task, gli step di verifica sono di due categorie:

**Verifica tipi/build** (sempre disponibile):
```bash
cd /Users/alessiobelcastro/Desktop/mangaReader
npx tsc --noEmit            # fail se ci sono errori TS
npm run build               # fail se il bundle non compila
```

**Verifica visuale** (per task che toccano UI):
```bash
npm run dev                 # → http://localhost:5173
```
Aprire la URL indicata nel task, osservare il comportamento descritto in "Atteso", chiudere con Ctrl+C.

**Vitest** (per task che includono test unitari su pure functions):
```bash
npx vitest run path/to/test
```

I commit usano sempre HEREDOC per il messaggio. Working directory implicita: `/Users/alessiobelcastro/Desktop/mangaReader`.

---

## Phase A — Scaffold (Tasks 1-4)

### Task 1: Spostare legacy & inizializzare Vite + React + TS

**Files:**
- Move: `index.html`, `styles.css`, `app.js` → `legacy/`
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`

- [ ] **Step 1: Spostare i file legacy**

```bash
mkdir -p legacy
git mv index.html styles.css app.js legacy/
git status -s
```
Atteso: `R index.html → legacy/index.html` ecc.

- [ ] **Step 2: Inizializzare package.json**

```bash
cat > package.json <<'EOF'
{
  "name": "yomi",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "eslint . --ext .ts,.tsx",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
EOF
```

- [ ] **Step 3: Installare dipendenze runtime e dev**

```bash
npm install react@^18 react-dom@^18 react-router-dom@^6 \
  @tanstack/react-query@^5 zustand@^4 framer-motion@^11 \
  lucide-react clsx tailwind-merge \
  @fontsource/shippori-mincho @fontsource/plus-jakarta-sans \
  @fontsource/noto-serif-jp @fontsource/jetbrains-mono

npm install -D typescript@^5 vite@^5 @vitejs/plugin-react \
  @types/react @types/react-dom \
  tailwindcss@^3 postcss autoprefixer \
  vitest @vitest/ui jsdom @testing-library/react @testing-library/jest-dom \
  eslint @typescript-eslint/parser @typescript-eslint/eslint-plugin \
  eslint-plugin-react eslint-plugin-react-hooks
```
Atteso: install completa senza errori.

- [ ] **Step 4: tsconfig.json e tsconfig.node.json**

```bash
cat > tsconfig.json <<'EOF'
{
  "compilerOptions": {
    "target": "ES2022",
    "useDefineForClassFields": true,
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": false,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "baseUrl": ".",
    "paths": { "@/*": ["src/*"] },
    "types": ["vitest/globals", "@testing-library/jest-dom"]
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
EOF

cat > tsconfig.node.json <<'EOF'
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts"]
}
EOF
```

- [ ] **Step 5: vite.config.ts con alias `@` e Vitest**

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test-setup.ts'],
    css: false,
  },
});
```

- [ ] **Step 6: index.html minimo + src/main.tsx + src/App.tsx + src/test-setup.ts + vite-env.d.ts**

```html
<!-- index.html -->
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Yomi · 読み</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

```ts
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

```tsx
// src/App.tsx
export default function App() {
  return <div style={{ padding: 24 }}>Yomi · scaffold OK</div>;
}
```

```ts
// src/test-setup.ts
import '@testing-library/jest-dom/vitest';
```

```ts
// src/vite-env.d.ts
/// <reference types="vite/client" />
```

- [ ] **Step 7: Smoke test**

```bash
npm run dev
```
Apri `http://localhost:5173`. Atteso: testo "Yomi · scaffold OK". Ctrl+C per fermare.

```bash
npm run build
```
Atteso: build completata, cartella `dist/` creata.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore(scaffold): inizializza Vite + React + TS, sposta vanilla in legacy/

Stack base: Vite 5, React 18, TypeScript 5 (strict), alias @ → src/.
Dipendenze runtime: react-router-dom, @tanstack/react-query, zustand,
framer-motion, lucide-react, @fontsource/*. Test: vitest + jsdom.
Smoke "scaffold OK" verificato in dev e build.
EOF
)"
```

---

### Task 2: Configurare Tailwind con palette Yomi e dark mode

**Files:**
- Create: `tailwind.config.ts`, `postcss.config.js`, `src/index.css`
- Modify: `src/main.tsx` (importa index.css + font), `src/App.tsx` (smoke con classi Tailwind)

- [ ] **Step 1: postcss.config.js + tailwind.config.ts**

```js
// postcss.config.js
export default {
  plugins: { tailwindcss: {}, autoprefixer: {} },
};
```

```ts
// tailwind.config.ts
import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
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
        'vermilion-d':    'rgb(var(--vermilion-d) / <alpha-value>)',
        'vermilion-l':    'rgb(var(--vermilion-l) / <alpha-value>)',
        gold:             'rgb(var(--gold) / <alpha-value>)',
        matcha:           'rgb(var(--matcha) / <alpha-value>)',
        indigo:           'rgb(var(--indigo) / <alpha-value>)',
        sakura:           'rgb(var(--sakura) / <alpha-value>)',
        border:           'rgb(var(--border) / <alpha-value>)',
      },
      fontFamily: {
        serif: ['"Shippori Mincho"', '"Noto Serif JP"', 'Georgia', 'serif'],
        sans:  ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        jp:    ['"Noto Serif JP"', '"Shippori Mincho"', 'serif'],
        mono:  ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        'xs':  '6px', 'sm':  '10px', 'md':  '16px',
        'lg':  '24px', 'xl':  '32px', '2xl': '44px',
      },
      boxShadow: {
        paper: '0 1px 2px rgba(26,24,20,0.04), 0 8px 24px -12px rgba(26,24,20,0.18)',
        card:  '0 1px 2px rgba(26,24,20,0.05), 0 16px 36px -18px rgba(26,24,20,0.28)',
        lift:  '0 4px 12px rgba(26,24,20,0.08), 0 32px 60px -24px rgba(26,24,20,0.40)',
        deep:  '0 24px 60px -12px rgba(26,24,20,0.55)',
      },
      keyframes: {
        'fade-up':    { '0%': { opacity: '0', transform: 'translateY(8px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'line-rise':  { '0%': { opacity: '0', transform: 'translateY(24px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        'dot-glow':   { '0%,100%': { boxShadow: '0 0 0 0 rgb(var(--matcha) / 0.6)' }, '50%': { boxShadow: '0 0 0 6px rgb(var(--matcha) / 0)' } },
        'spin-slow':  { to: { transform: 'rotate(360deg)' } },
        'shimmer':    { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
      },
      animation: {
        'fade-up':   'fade-up 0.6s cubic-bezier(0.22,1,0.36,1) both',
        'line-rise': 'line-rise 0.8s cubic-bezier(0.22,1,0.36,1) both',
        'dot-glow':  'dot-glow 2s infinite',
        'spin-slow': 'spin-slow 60s linear infinite',
        'shimmer':   'shimmer 1.6s linear infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
```

- [ ] **Step 2: src/index.css con CSS variables (light + dark)**

```css
/* src/index.css */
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
    --vermilion-d: 168 51 26;
    --vermilion-l: 231 106 63;
    --gold: 201 169 97;
    --matcha: 107 142 111;
    --indigo: 46 58 79;
    --sakura: 232 181 189;
    --border: 26 24 20;
  }
  .dark {
    --bg: 20 17 13;
    --surface-1: 31 27 22;
    --surface-2: 42 37 32;
    --text-primary: 244 236 224;
    --text-secondary: 184 172 151;
    --text-tertiary: 122 113 101;
    --vermilion: 231 106 63;
    --vermilion-d: 210 69 30;
    --vermilion-l: 250 130 90;
    --gold: 217 184 114;
    --matcha: 136 176 140;
    --indigo: 78 100 138;
    --sakura: 235 192 200;
    --border: 244 236 224;
  }
  html, body, #root { height: 100%; }
  body {
    @apply bg-bg text-text-primary font-sans antialiased;
    background-image:
      radial-gradient(1200px 800px at 20% 0%, rgb(var(--vermilion) / 0.07), transparent 60%),
      radial-gradient(900px 600px at 100% 100%, rgb(var(--matcha) / 0.08), transparent 60%);
  }
  ::selection { background: rgb(var(--vermilion)); color: rgb(var(--surface-1)); }
}
```

- [ ] **Step 3: Importare CSS + font in main.tsx**

```ts
// src/main.tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/shippori-mincho/400.css';
import '@fontsource/shippori-mincho/600.css';
import '@fontsource/shippori-mincho/700.css';
import '@fontsource/plus-jakarta-sans/400.css';
import '@fontsource/plus-jakarta-sans/500.css';
import '@fontsource/plus-jakarta-sans/600.css';
import '@fontsource/plus-jakarta-sans/700.css';
import '@fontsource/noto-serif-jp/700.css';
import '@fontsource/jetbrains-mono/400.css';
import './index.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
```

- [ ] **Step 4: Smoke con classi Tailwind in App.tsx**

```tsx
// src/App.tsx
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card">
        <div className="text-xs font-mono text-vermilion uppercase tracking-widest mb-1">読 · Yomi</div>
        <h1 className="font-serif text-3xl text-text-primary">Tailwind OK</h1>
        <p className="mt-2 text-text-secondary">washi + vermilion attivo</p>
        <button
          className="mt-4 rounded-full bg-text-primary px-4 py-2 text-bg text-sm"
          onClick={() => document.documentElement.classList.toggle('dark')}
        >
          Toggle dark
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verifica visuale**

```bash
npm run dev
```
Apri `http://localhost:5173`. Atteso: card crema con titolo serif "Tailwind OK", testo vermilion "読 · Yomi", bottone "Toggle dark" che inverte la palette in lacquer scuro.

- [ ] **Step 6: Build check**

```bash
npm run build
```
Atteso: bundle compila, dist/ creata.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore(theme): configura Tailwind con palette Yomi e dark mode via CSS vars

- tailwind.config.ts con colori semantici (bg, surface-*, vermilion,
  gold, matcha, indigo, sakura, ecc.) come rgb(var(--token) / <alpha-value>)
- darkMode: 'class', palette light/dark inline in src/index.css come
  variabili CSS — un solo set di utility, nessun raddoppio dark:*
- Font @fontsource importati in main.tsx (offline-friendly)
- App.tsx smoke verifica light/dark toggle
EOF
)"
```

---

### Task 3: Splash inline + theme bootstrap script in index.html

**Files:**
- Modify: `index.html` (aggiunge script tema + splash)
- Modify: `src/main.tsx` (rimuove splash dopo mount)

- [ ] **Step 1: Aggiornare index.html**

```html
<!-- index.html -->
<!doctype html>
<html lang="it">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Yomi · 読み — Manga Reader</title>
    <meta name="description" content="Yomi — un browser per leggere, non per essere distratti." />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />

    <!-- Theme bootstrap: applica .dark prima di qualsiasi paint -->
    <script>
      try {
        const raw = localStorage.getItem('yomi:ui');
        const ui = raw ? JSON.parse(raw) : null;
        const theme = ui?.state?.theme ?? 'system';
        const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
        if (theme === 'dark' || (theme === 'system' && prefersDark)) {
          document.documentElement.classList.add('dark');
        }
      } catch {}
    </script>

    <!-- Splash inline -->
    <style>
      #yomi-splash {
        position: fixed; inset: 0; display: grid; place-items: center;
        background: #F4ECE0; transition: opacity .4s ease; z-index: 9999;
      }
      .dark #yomi-splash { background: #14110D; }
      #yomi-splash > div {
        width: 64px; height: 64px; background: #D2451E; border-radius: 14px;
        display: grid; place-items: center; transform: rotate(-2deg);
        box-shadow: 0 8px 22px -10px rgba(210,69,30,.6);
      }
      #yomi-splash span {
        font-family: 'Noto Serif JP', serif; color: #FBF4E6;
        font-size: 30px; font-weight: 700;
      }
    </style>
  </head>
  <body>
    <div id="yomi-splash"><div><span>読</span></div></div>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 2: Creare public/favicon.svg**

```bash
mkdir -p public
cat > public/favicon.svg <<'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="4" y="4" width="56" height="56" rx="14" fill="#D2451E" transform="rotate(-2 32 32)"/>
  <text x="50%" y="50%" text-anchor="middle" dominant-baseline="central"
        font-family="Noto Serif JP, serif" font-size="38" font-weight="700"
        fill="#FBF4E6" transform="rotate(-2 32 32)">読</text>
</svg>
EOF
```

- [ ] **Step 3: Aggiungere rimozione splash in main.tsx**

```ts
// src/main.tsx — solo la coda, dopo render
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

requestAnimationFrame(() => {
  const splash = document.getElementById('yomi-splash');
  if (!splash) return;
  splash.style.opacity = '0';
  setTimeout(() => splash.remove(), 400);
});
```

- [ ] **Step 4: Verifica visuale**

```bash
npm run dev
```
Atteso: caricando la pagina vedi per ~50ms il bollino 読 vermilion centrato su sfondo washi (o sumi se sei in dark), poi sfuma e lascia spazio a "Tailwind OK".

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(splash): bootstrap tema pre-paint + splash inline coerente

- <script> inline in index.html legge localStorage['yomi:ui'] e applica
  .dark a <html> prima di qualsiasi paint (no FOUC tema)
- Splash 読 vermilion-on-washi (sumi in dark), rimossa via rAF dopo mount
- public/favicon.svg con stesso glifo
EOF
)"
```

---

### Task 4: ESLint config minima

**Files:**
- Create: `.eslintrc.cjs`, `.eslintignore`

- [ ] **Step 1: Scrivere .eslintrc.cjs**

```js
// .eslintrc.cjs
module.exports = {
  root: true,
  env: { browser: true, es2022: true, node: true },
  parser: '@typescript-eslint/parser',
  parserOptions: { ecmaVersion: 'latest', sourceType: 'module', ecmaFeatures: { jsx: true } },
  plugins: ['@typescript-eslint', 'react', 'react-hooks'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react/recommended',
    'plugin:react-hooks/recommended',
  ],
  settings: { react: { version: 'detect' } },
  rules: {
    'react/react-in-jsx-scope': 'off',
    'react/prop-types': 'off',
    '@typescript-eslint/no-unused-vars': ['warn', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    '@typescript-eslint/consistent-type-imports': 'warn',
  },
};
```

- [ ] **Step 2: .eslintignore**

```bash
cat > .eslintignore <<'EOF'
dist
node_modules
legacy
EOF
```

- [ ] **Step 3: Lint check**

```bash
npm run lint
```
Atteso: nessun errore (eventuali warning solo se ci sono var inutilizzate).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore(lint): aggiunge ESLint config (TS + React hooks)"
```

---

## Phase B — Domain types, lib helpers, MangaDex services (Tasks 5-9)

### Task 5: Domain types + lib helpers + constants

**Files:**
- Create: `src/types/manga.ts`, `src/lib/cn.ts`, `src/lib/debounce.ts`, `src/lib/constants.ts`, `src/lib/motion.ts`
- Test: `src/lib/__tests__/debounce.test.ts`, `src/lib/__tests__/cn.test.ts`

- [ ] **Step 1: src/types/manga.ts**

```ts
// src/types/manga.ts — domain model
export type MangaStatus = 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
export type ContentRating = 'safe' | 'suggestive' | 'erotica';
export type ReadingDirection = 'rtl' | 'ltr';

export interface Manga {
  id: string;
  title: string;            // it → en → ja-romaji
  jp: string;               // titolo originale ja se disponibile (vuoto se no)
  altTitles: string[];
  author: string;
  artist: string;
  year: number | null;
  status: MangaStatus;
  contentRating: ContentRating;
  originalLanguage: string; // 'ja' | 'ko' | 'zh' | ...
  genres: string[];         // tag names
  syn: string;              // it → en
  coverFile: string | null;
  ratingScore: number | null;
  followedCount: number | null;
}

export interface Chapter {
  id: string;
  mangaId: string;
  number: string;           // '142', '12.5', 'Oneshot'
  title: string | null;
  volume: string | null;
  publishAt: string;        // ISO
  pages: number | null;
  language: 'it';
}

export interface ChapterPages {
  chapterId: string;
  baseUrl: string;
  hash: string;
  files: string[];
  dataSaverFiles: string[];
}

export interface Tag {
  id: string;
  name: string;
  group: 'genre' | 'theme' | 'format' | 'content';
}
```

- [ ] **Step 2: src/lib/cn.ts**

```ts
// src/lib/cn.ts — classnames helper (clsx + twMerge)
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
```

- [ ] **Step 3: src/lib/debounce.ts**

```ts
// src/lib/debounce.ts
export function debounce<F extends (...args: never[]) => void>(
  fn: F,
  wait: number,
): F & { cancel: () => void; flush: () => void } {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let lastArgs: Parameters<F> | null = null;

  const wrapped = ((...args: Parameters<F>) => {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = null;
      fn(...(lastArgs as Parameters<F>));
    }, wait);
  }) as F & { cancel: () => void; flush: () => void };

  wrapped.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    lastArgs = null;
  };
  wrapped.flush = () => {
    if (timer && lastArgs) {
      clearTimeout(timer);
      timer = null;
      fn(...(lastArgs as Parameters<F>));
    }
  };
  return wrapped;
}
```

- [ ] **Step 4: src/lib/constants.ts**

```ts
// src/lib/constants.ts
export const MANGADEX_API = 'https://api.mangadex.org';
export const MANGADEX_UPLOADS = 'https://uploads.mangadex.org';

export const CONTENT_RATINGS = ['safe', 'suggestive', 'erotica'] as const;

export const COVER_SIZES = {
  sm: 256,
  md: 256,
  lg: 512,
  xl: 512,
} as const;

export const SEARCH_DEBOUNCE_MS = 300;
export const PROGRESS_DEBOUNCE_MS = 800;
```

- [ ] **Step 5: src/lib/motion.ts (variants condivise)**

```ts
// src/lib/motion.ts — Framer Motion variants riutilizzabili
import type { Variants, Transition } from 'framer-motion';
import type { ReadingDirection } from '@/types/manga';

export const ease: Transition['ease'] = [0.22, 1, 0.36, 1];

export const fadeUp: Variants = {
  hidden:  { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

export const fadeIn: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.4, ease } },
};

export const lineRise: Variants = {
  hidden:  { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease } },
};

export const stagger = (gap = 0.05, delay = 0): Variants => ({
  hidden:  {},
  visible: { transition: { staggerChildren: gap, delayChildren: delay } },
});

export const routeTransition: Variants = {
  hidden:  { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease } },
  exit:    { opacity: 0, y: -8, transition: { duration: 0.2, ease } },
};

export const pageTurnVariants = {
  enter: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? 60 : -60,
    rotateY: dir === 'rtl' ? 8 : -8,
    opacity: 0,
    filter: 'brightness(0.85)',
  }),
  center: {
    x: 0, rotateY: 0, opacity: 1, filter: 'brightness(1)',
    transition: { duration: 0.45, ease },
  },
  exit: (dir: ReadingDirection) => ({
    x: dir === 'rtl' ? -80 : 80,
    rotateY: dir === 'rtl' ? -12 : 12,
    opacity: 0,
    filter: 'brightness(0.7)',
    transition: { duration: 0.4, ease },
  }),
};

export const reducedMotionFade: Variants = {
  hidden:  { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit:    { opacity: 0, transition: { duration: 0.15 } },
};
```

- [ ] **Step 6: Test debounce**

```ts
// src/lib/__tests__/debounce.test.ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { debounce } from '../debounce';

describe('debounce', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('chiama la funzione una sola volta dopo l\'attesa', () => {
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d(); d(); d();
    expect(fn).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('passa gli ultimi argomenti', () => {
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d('a'); d('b'); d('c');
    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledWith('c');
  });

  it('cancel previene la chiamata', () => {
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d(); d.cancel();
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();
  });

  it('flush invoca subito con gli ultimi argomenti', () => {
    const fn = vi.fn();
    const d = debounce(fn, 100);
    d('x');
    d.flush();
    expect(fn).toHaveBeenCalledWith('x');
  });
});
```

- [ ] **Step 7: Test cn**

```ts
// src/lib/__tests__/cn.test.ts
import { describe, it, expect } from 'vitest';
import { cn } from '../cn';

describe('cn', () => {
  it('concatena strings', () => {
    expect(cn('a', 'b')).toBe('a b');
  });
  it('filtra falsy', () => {
    expect(cn('a', false, null, undefined, '', 'b')).toBe('a b');
  });
  it('twMerge risolve conflitti Tailwind', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4');
  });
  it('gestisce array e objects', () => {
    expect(cn(['a', 'b'], { c: true, d: false })).toBe('a b c');
  });
});
```

- [ ] **Step 8: Run tests + tsc**

```bash
npx vitest run src/lib/__tests__
```
Atteso: 8 test passano (4 debounce + 4 cn).

```bash
npx tsc --noEmit
```
Atteso: nessun errore.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(types,lib): aggiunge domain types + helpers (cn, debounce, motion)

- types/manga.ts: Manga, Chapter, ChapterPages, Tag, ReadingDirection
- lib/cn.ts: clsx + tailwind-merge wrapper
- lib/debounce.ts: tipata, con cancel/flush
- lib/constants.ts: MANGADEX_API base, COVER_SIZES, debounce defaults
- lib/motion.ts: Framer variants (fadeUp, lineRise, stagger,
  routeTransition, pageTurnVariants, reducedMotionFade)
- Test Vitest per debounce e cn (8 passano)
EOF
)"
```

---

### Task 6: MangaDex types + client + cover URL builder

**Files:**
- Create: `src/services/mangadex/types.ts`, `src/services/mangadex/client.ts`, `src/services/mangadex/cover.ts`
- Test: `src/services/mangadex/__tests__/cover.test.ts`

- [ ] **Step 1: src/services/mangadex/types.ts**

```ts
// src/services/mangadex/types.ts — shape API MangaDex (subset usato)

export interface MdLocalizedString { [lang: string]: string }

export interface MdRelationship<T = unknown> {
  id: string;
  type: string;
  attributes?: T;
}

export interface MdCoverArtAttrs { fileName: string; volume?: string | null }
export interface MdAuthorAttrs { name: string }

export interface MdMangaAttrs {
  title: MdLocalizedString;
  altTitles: MdLocalizedString[];
  description: MdLocalizedString;
  originalLanguage: string;
  status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
  year: number | null;
  contentRating: 'safe' | 'suggestive' | 'erotica' | 'pornographic';
  tags: Array<{ id: string; type: 'tag'; attributes: { name: MdLocalizedString; group: string } }>;
  rating?: { bayesian?: number };
  followedCount?: number;
}

export interface MdManga {
  id: string;
  type: 'manga';
  attributes: MdMangaAttrs;
  relationships: MdRelationship[];
}

export interface MdChapterAttrs {
  chapter: string | null;
  title: string | null;
  volume: string | null;
  publishAt: string;
  pages: number;
  translatedLanguage: string;
}

export interface MdChapter {
  id: string;
  type: 'chapter';
  attributes: MdChapterAttrs;
  relationships: MdRelationship[];
}

export interface MdAtHomeResponse {
  result: 'ok';
  baseUrl: string;
  chapter: { hash: string; data: string[]; dataSaver: string[] };
}

export interface MdTagAttrs {
  name: MdLocalizedString;
  group: 'genre' | 'theme' | 'format' | 'content';
}

export interface MdTag {
  id: string;
  type: 'tag';
  attributes: MdTagAttrs;
}

export interface MdListResponse<T> {
  result: 'ok';
  data: T[];
  limit: number;
  offset: number;
  total: number;
}

export interface MdSingleResponse<T> {
  result: 'ok';
  data: T;
}
```

- [ ] **Step 2: src/services/mangadex/client.ts**

```ts
// src/services/mangadex/client.ts — fetch wrapper, qs builder, error class
import { MANGADEX_API } from '@/lib/constants';

export class MangaDexError extends Error {
  status: number;
  retryAfter?: number;
  constructor(message: string, status: number, retryAfter?: number) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

/** Builds query string handling repeated keys (`includes[]=cover_art&includes[]=author`). */
export function buildQs(params: Record<string, string | number | boolean | string[] | undefined>): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null) continue;
    if (Array.isArray(v)) {
      for (const item of v) sp.append(k, String(item));
    } else {
      sp.append(k, String(v));
    }
  }
  const s = sp.toString();
  return s ? `?${s}` : '';
}

export async function mdFetch<T>(path: string, params: Record<string, unknown> = {}): Promise<T> {
  const url = MANGADEX_API + path + buildQs(params as never);
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    const ra = res.headers.get('retry-after');
    throw new MangaDexError(
      `MangaDex ${res.status} on ${path}`,
      res.status,
      ra ? Number(ra) : undefined,
    );
  }
  return res.json() as Promise<T>;
}
```

- [ ] **Step 3: src/services/mangadex/cover.ts**

```ts
// src/services/mangadex/cover.ts — cover URL builder
import { MANGADEX_UPLOADS, COVER_SIZES } from '@/lib/constants';
import type { Manga } from '@/types/manga';

export type CoverSize = keyof typeof COVER_SIZES; // 'sm' | 'md' | 'lg' | 'xl'

export function buildCoverUrl(mangaId: string, fileName: string, size: CoverSize): string {
  const px = COVER_SIZES[size];
  return `${MANGADEX_UPLOADS}/covers/${mangaId}/${fileName}.${px}.jpg`;
}

export function coverUrlFor(manga: Pick<Manga, 'id' | 'coverFile'>, size: CoverSize): string | null {
  if (!manga.coverFile) return null;
  return buildCoverUrl(manga.id, manga.coverFile, size);
}
```

- [ ] **Step 4: Test cover URL builder**

```ts
// src/services/mangadex/__tests__/cover.test.ts
import { describe, it, expect } from 'vitest';
import { buildCoverUrl, coverUrlFor } from '../cover';

describe('cover', () => {
  it('build URL 256 per size sm/md', () => {
    expect(buildCoverUrl('abc', 'cover.jpg', 'sm'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.256.jpg');
    expect(buildCoverUrl('abc', 'cover.jpg', 'md'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.256.jpg');
  });
  it('build URL 512 per size lg/xl', () => {
    expect(buildCoverUrl('abc', 'cover.jpg', 'lg'))
      .toBe('https://uploads.mangadex.org/covers/abc/cover.jpg.512.jpg');
  });
  it('coverUrlFor restituisce null se manca coverFile', () => {
    expect(coverUrlFor({ id: 'x', coverFile: null }, 'md')).toBeNull();
  });
  it('coverUrlFor compone URL valido', () => {
    expect(coverUrlFor({ id: 'x', coverFile: 'a.jpg' }, 'lg'))
      .toBe('https://uploads.mangadex.org/covers/x/a.jpg.512.jpg');
  });
});
```

- [ ] **Step 5: Run tests + tsc**

```bash
npx vitest run src/services/mangadex/__tests__
npx tsc --noEmit
```
Atteso: 4 test passano, no TS errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(mangadex): aggiunge types API, fetch client e cover URL builder con test"
```

---

### Task 7: Mangadex mappers (con test)

**Files:**
- Create: `src/services/mangadex/mappers.ts`
- Test: `src/services/mangadex/__tests__/mappers.test.ts`

- [ ] **Step 1: src/services/mangadex/mappers.ts**

```ts
// src/services/mangadex/mappers.ts — converte API → domain
import type { Manga, Chapter, ChapterPages, Tag } from '@/types/manga';
import type {
  MdManga, MdChapter, MdAtHomeResponse, MdTag,
  MdLocalizedString, MdRelationship, MdCoverArtAttrs, MdAuthorAttrs,
} from './types';

/** Picks first available localized string in priority order. */
export function pickLocalized(
  obj: MdLocalizedString | MdLocalizedString[] | undefined,
  prefer: string[] = ['it', 'en', 'ja-ro', 'ja'],
): string {
  if (!obj) return '';
  // case array (altTitles)
  if (Array.isArray(obj)) {
    for (const lang of prefer) {
      const found = obj.find((entry) => lang in entry);
      if (found?.[lang]) return found[lang];
    }
    return Object.values(obj[0] ?? {})[0] ?? '';
  }
  for (const lang of prefer) if (obj[lang]) return obj[lang];
  const firstVal = Object.values(obj)[0];
  return firstVal ?? '';
}

/** Extract Japanese title from altTitles or main title. */
export function pickJpTitle(main: MdLocalizedString, alt: MdLocalizedString[]): string {
  if (main.ja) return main.ja;
  for (const t of alt) {
    if (t.ja) return t.ja;
  }
  return '';
}

function findRel<T>(rels: MdRelationship[], type: string): MdRelationship<T> | undefined {
  return rels.find((r) => r.type === type) as MdRelationship<T> | undefined;
}

export function mapManga(api: MdManga): Manga {
  const a = api.attributes;
  const cover = findRel<MdCoverArtAttrs>(api.relationships, 'cover_art');
  const author = findRel<MdAuthorAttrs>(api.relationships, 'author');
  const artist = findRel<MdAuthorAttrs>(api.relationships, 'artist');

  const genres = a.tags
    .filter((t) => t.attributes.group === 'genre' || t.attributes.group === 'theme')
    .map((t) => pickLocalized(t.attributes.name, ['it', 'en']))
    .filter(Boolean);

  return {
    id: api.id,
    title: pickLocalized(a.title, ['it', 'en', 'ja-ro', 'ja']),
    jp: pickJpTitle(a.title, a.altTitles),
    altTitles: a.altTitles
      .map((t) => Object.values(t)[0])
      .filter((v): v is string => Boolean(v)),
    author: author?.attributes?.name ?? 'Sconosciuto',
    artist: artist?.attributes?.name ?? '',
    year: a.year,
    status: a.status,
    contentRating: a.contentRating === 'pornographic' ? 'erotica' : a.contentRating,
    originalLanguage: a.originalLanguage,
    genres,
    syn: pickLocalized(a.description, ['it', 'en']),
    coverFile: cover?.attributes?.fileName ?? null,
    ratingScore: a.rating?.bayesian ?? null,
    followedCount: a.followedCount ?? null,
  };
}

export function mapChapter(api: MdChapter): Chapter {
  const a = api.attributes;
  const mangaRel = findRel(api.relationships, 'manga');
  return {
    id: api.id,
    mangaId: mangaRel?.id ?? '',
    number: a.chapter ?? 'Oneshot',
    title: a.title || null,
    volume: a.volume || null,
    publishAt: a.publishAt,
    pages: a.pages || null,
    language: 'it',
  };
}

export function mapChapterPages(chapterId: string, api: MdAtHomeResponse): ChapterPages {
  return {
    chapterId,
    baseUrl: api.baseUrl,
    hash: api.chapter.hash,
    files: api.chapter.data,
    dataSaverFiles: api.chapter.dataSaver,
  };
}

export function mapTag(api: MdTag): Tag {
  return {
    id: api.id,
    name: pickLocalized(api.attributes.name, ['it', 'en']),
    group: api.attributes.group,
  };
}
```

- [ ] **Step 2: Test mappers**

```ts
// src/services/mangadex/__tests__/mappers.test.ts
import { describe, it, expect } from 'vitest';
import { pickLocalized, pickJpTitle, mapManga, mapChapter, mapChapterPages } from '../mappers';
import type { MdManga, MdChapter, MdAtHomeResponse } from '../types';

describe('pickLocalized', () => {
  it('preferenza italiano', () => {
    expect(pickLocalized({ en: 'Hi', it: 'Ciao' })).toBe('Ciao');
  });
  it('fallback inglese', () => {
    expect(pickLocalized({ en: 'Hi', ja: 'こんにちは' })).toBe('Hi');
  });
  it('fallback ja-ro', () => {
    expect(pickLocalized({ ja: 'こ', 'ja-ro': 'Ko' })).toBe('Ko');
  });
  it('vuoto su input vuoto', () => {
    expect(pickLocalized(undefined)).toBe('');
  });
  it('gestisce array di altTitles', () => {
    const alt = [{ en: 'Vagabond' }, { ja: 'バガボンド' }];
    expect(pickLocalized(alt, ['it', 'en'])).toBe('Vagabond');
  });
});

describe('pickJpTitle', () => {
  it('preferisce title.ja', () => {
    expect(pickJpTitle({ en: 'Vagabond', ja: 'バガボンド' }, [])).toBe('バガボンド');
  });
  it('cerca altTitles.ja se main non ha ja', () => {
    expect(pickJpTitle({ en: 'X' }, [{ ja: '日本' }])).toBe('日本');
  });
  it('vuoto se non c\'è ja da nessuna parte', () => {
    expect(pickJpTitle({ en: 'X' }, [{ ko: '한국' }])).toBe('');
  });
});

describe('mapManga', () => {
  const sample: MdManga = {
    id: 'abc',
    type: 'manga',
    attributes: {
      title: { it: 'Vagabondo', en: 'Vagabond', ja: 'バガボンド' },
      altTitles: [{ ja: 'バガボンド' }],
      description: { it: 'Storia italiana', en: 'English' },
      originalLanguage: 'ja',
      status: 'hiatus',
      year: 1998,
      contentRating: 'safe',
      tags: [
        { id: 't1', type: 'tag', attributes: { name: { it: 'Azione', en: 'Action' }, group: 'genre' } },
        { id: 't2', type: 'tag', attributes: { name: { en: 'Drama' }, group: 'theme' } },
        { id: 't3', type: 'tag', attributes: { name: { en: 'Long Strip' }, group: 'format' } },
      ],
      followedCount: 99000,
      rating: { bayesian: 9.2 },
    },
    relationships: [
      { id: 'auth1', type: 'author', attributes: { name: 'Inoue' } },
      { id: 'cov1',  type: 'cover_art', attributes: { fileName: 'cover.jpg' } },
    ],
  };

  it('preferisce titolo italiano', () => {
    expect(mapManga(sample).title).toBe('Vagabondo');
  });
  it('estrae jp title', () => {
    expect(mapManga(sample).jp).toBe('バガボンド');
  });
  it('mappa autore e cover file', () => {
    const m = mapManga(sample);
    expect(m.author).toBe('Inoue');
    expect(m.coverFile).toBe('cover.jpg');
  });
  it('include genres+themes ma esclude format', () => {
    const m = mapManga(sample);
    expect(m.genres).toEqual(['Azione', 'Drama']);
  });
  it('declassa pornographic a erotica', () => {
    const porn = { ...sample, attributes: { ...sample.attributes, contentRating: 'pornographic' as const } };
    expect(mapManga(porn).contentRating).toBe('erotica');
  });
  it('coverFile null se non c\'è relationship', () => {
    const noCover = { ...sample, relationships: [{ id: 'auth1', type: 'author', attributes: { name: 'Inoue' } }] };
    expect(mapManga(noCover).coverFile).toBeNull();
  });
});

describe('mapChapter', () => {
  it('estrae numero, title, volume, mangaId', () => {
    const c: MdChapter = {
      id: 'ch1', type: 'chapter',
      attributes: { chapter: '142', title: 'Il vento', volume: '15', publishAt: '2024-01-01T00:00:00Z', pages: 24, translatedLanguage: 'it' },
      relationships: [{ id: 'm1', type: 'manga' }],
    };
    const out = mapChapter(c);
    expect(out.number).toBe('142');
    expect(out.title).toBe('Il vento');
    expect(out.volume).toBe('15');
    expect(out.mangaId).toBe('m1');
    expect(out.pages).toBe(24);
  });
  it('chapter null → "Oneshot"', () => {
    const c: MdChapter = {
      id: 'x', type: 'chapter',
      attributes: { chapter: null, title: null, volume: null, publishAt: '2024-01-01T00:00:00Z', pages: 30, translatedLanguage: 'it' },
      relationships: [{ id: 'm1', type: 'manga' }],
    };
    expect(mapChapter(c).number).toBe('Oneshot');
  });
});

describe('mapChapterPages', () => {
  it('costruisce ChapterPages dall\'at-home response', () => {
    const ah: MdAtHomeResponse = {
      result: 'ok',
      baseUrl: 'https://x.network',
      chapter: { hash: 'h', data: ['1.png', '2.png'], dataSaver: ['1s.jpg', '2s.jpg'] },
    };
    const out = mapChapterPages('cid', ah);
    expect(out.baseUrl).toBe('https://x.network');
    expect(out.hash).toBe('h');
    expect(out.files).toEqual(['1.png', '2.png']);
    expect(out.dataSaverFiles).toEqual(['1s.jpg', '2s.jpg']);
  });
});
```

- [ ] **Step 3: Run tests + tsc**

```bash
npx vitest run src/services/mangadex/__tests__/mappers.test.ts
npx tsc --noEmit
```
Atteso: tutti i test passano (~14), no TS errors.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(mangadex): mapper API → domain con test (it→en→ja-ro fallback)

- pickLocalized con priorità lingue
- pickJpTitle estrae giapponese da main o altTitles
- mapManga normalizza titolo, autore, generi (genre+theme), cover, rating
- declassa contentRating 'pornographic' a 'erotica'
- mapChapter/mapChapterPages/mapTag completi
- 14 test Vitest verdi
EOF
)"
```

---

### Task 8: MangaDex services (manga, chapter, tags)

**Files:**
- Create: `src/services/mangadex/manga.ts`, `src/services/mangadex/chapter.ts`, `src/services/mangadex/tags.ts`, `src/services/mangadex/index.ts`

- [ ] **Step 1: src/services/mangadex/manga.ts**

```ts
// src/services/mangadex/manga.ts
import { mdFetch } from './client';
import { mapManga } from './mappers';
import type { Manga } from '@/types/manga';
import type { MdManga, MdListResponse, MdSingleResponse } from './types';
import { CONTENT_RATINGS } from '@/lib/constants';

const COMMON_INCLUDES = ['cover_art', 'author', 'artist'];

export interface ListOptions {
  limit?: number;
  offset?: number;
  title?: string;
  order?: Record<string, 'asc' | 'desc'>;
  ids?: string[];
}

function flattenOrder(order?: Record<string, 'asc' | 'desc'>) {
  const out: Record<string, 'asc' | 'desc'> = {};
  if (!order) return out;
  for (const [k, v] of Object.entries(order)) {
    out[`order[${k}]`] = v;
  }
  return out;
}

export interface ListResult {
  data: Manga[];
  total: number;
  limit: number;
  offset: number;
}

export async function listManga(opts: ListOptions = {}): Promise<ListResult> {
  const params = {
    limit: opts.limit ?? 20,
    offset: opts.offset ?? 0,
    title: opts.title,
    'availableTranslatedLanguage[]': ['it'],
    'contentRating[]': [...CONTENT_RATINGS],
    'includes[]': COMMON_INCLUDES,
    'ids[]': opts.ids,
    ...flattenOrder(opts.order),
  };
  const res = await mdFetch<MdListResponse<MdManga>>('/manga', params);
  return {
    data: res.data.map(mapManga),
    total: res.total,
    limit: res.limit,
    offset: res.offset,
  };
}

export async function getManga(id: string): Promise<Manga> {
  const res = await mdFetch<MdSingleResponse<MdManga>>(`/manga/${id}`, {
    'includes[]': COMMON_INCLUDES,
  });
  return mapManga(res.data);
}

export async function searchManga(query: string, limit = 10): Promise<Manga[]> {
  if (!query.trim()) return [];
  const { data } = await listManga({ title: query.trim(), limit });
  return data;
}

export async function listTrending(limit = 5): Promise<Manga[]> {
  const { data } = await listManga({ limit, order: { followedCount: 'desc' } });
  return data;
}
```

- [ ] **Step 2: src/services/mangadex/chapter.ts**

```ts
// src/services/mangadex/chapter.ts
import { mdFetch } from './client';
import { mapChapter, mapChapterPages, mapManga } from './mappers';
import type { Chapter, ChapterPages, Manga } from '@/types/manga';
import type { MdChapter, MdAtHomeResponse, MdListResponse, MdManga } from './types';

export async function listChapters(mangaId: string, limit = 100, offset = 0): Promise<{
  data: Chapter[]; total: number; limit: number; offset: number;
}> {
  const res = await mdFetch<MdListResponse<MdChapter>>(`/manga/${mangaId}/feed`, {
    limit, offset,
    'translatedLanguage[]': ['it'],
    'order[chapter]': 'desc',
    'order[volume]': 'desc',
    'includes[]': ['scanlation_group'],
    'contentRating[]': ['safe', 'suggestive', 'erotica'],
  });
  return {
    data: res.data.map(mapChapter),
    total: res.total,
    limit: res.limit,
    offset: res.offset,
  };
}

export async function getChapterPages(chapterId: string): Promise<ChapterPages> {
  const res = await mdFetch<MdAtHomeResponse>(`/at-home/server/${chapterId}`);
  return mapChapterPages(chapterId, res);
}

export interface NewReleaseEntry { chapter: Chapter; manga: Manga | null }

export async function listNewReleases(limit = 12): Promise<NewReleaseEntry[]> {
  const res = await mdFetch<MdListResponse<MdChapter>>('/chapter', {
    limit,
    'translatedLanguage[]': ['it'],
    'order[publishAt]': 'desc',
    'includes[]': ['manga', 'scanlation_group'],
    'contentRating[]': ['safe', 'suggestive', 'erotica'],
  });
  // include manga relationship as embedded — fetch covers separately if needed
  return res.data.map((c) => {
    const mangaRel = c.relationships.find((r) => r.type === 'manga');
    return {
      chapter: mapChapter(c),
      manga: mangaRel?.attributes
        ? mapManga({
            id: mangaRel.id,
            type: 'manga',
            attributes: mangaRel.attributes as MdManga['attributes'],
            relationships: [],
          })
        : null,
    };
  });
}
```

- [ ] **Step 3: src/services/mangadex/tags.ts**

```ts
// src/services/mangadex/tags.ts
import { mdFetch } from './client';
import { mapTag } from './mappers';
import type { Tag } from '@/types/manga';
import type { MdTag, MdListResponse } from './types';

export async function listTags(): Promise<Tag[]> {
  const res = await mdFetch<MdListResponse<MdTag>>('/manga/tag');
  return res.data.map(mapTag);
}
```

- [ ] **Step 4: src/services/mangadex/index.ts (barrel)**

```ts
// src/services/mangadex/index.ts
export * from './manga';
export * from './chapter';
export * from './tags';
export * from './cover';
export { MangaDexError } from './client';
export type { CoverSize } from './cover';
```

- [ ] **Step 5: tsc check**

```bash
npx tsc --noEmit
```
Atteso: nessun errore.

- [ ] **Step 6: Smoke test API live (verifica che il client risponda)**

Aggiungi temporaneamente in `src/App.tsx`:
```tsx
import { useEffect, useState } from 'react';
import { listTrending } from '@/services/mangadex';
import type { Manga } from '@/types/manga';

export default function App() {
  const [data, setData] = useState<Manga[]>([]);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    listTrending(3).then(setData).catch((e) => setErr(String(e)));
  }, []);
  return (
    <div className="p-8">
      <h1 className="font-serif text-2xl">Trending IT</h1>
      {err && <div className="text-vermilion">{err}</div>}
      <ul className="mt-4 space-y-2">
        {data.map((m) => (
          <li key={m.id} className="font-mono text-sm">
            {m.title} <span className="text-text-tertiary">— {m.jp}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
```

```bash
npm run dev
```
Apri `http://localhost:5173`. Atteso: lista di 3 titoli reali italiani da MangaDex (es. "One Piece", "Solo Leveling", ...). Se vedi un errore CORS o di rete, indica un problema nel client.

- [ ] **Step 7: Reverti App.tsx allo smoke Tailwind del Task 2**

```tsx
// src/App.tsx — restore smoke
export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card">
        <div className="text-xs font-mono text-vermilion uppercase tracking-widest mb-1">読 · Yomi</div>
        <h1 className="font-serif text-3xl text-text-primary">Services OK</h1>
      </div>
    </div>
  );
}
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(mangadex): aggiunge service layer (manga, chapter, tags)

- listManga / getManga / searchManga / listTrending con filtri italiani
- listChapters / getChapterPages / listNewReleases
- listTags
- index.ts barrel export
- Smoke verificato con chiamata live a /manga?order[followedCount]=desc
EOF
)"
```

---

### Task 9: Test che le mappers degradano gracefully con risposte parziali

**Files:**
- Modify: `src/services/mangadex/__tests__/mappers.test.ts` (aggiunge edge case)

- [ ] **Step 1: Aggiungere test su input difensivi**

Apri `src/services/mangadex/__tests__/mappers.test.ts`, aggiungi alla fine del file:

```ts
describe('mapManga edge cases', () => {
  const minimal = {
    id: 'm', type: 'manga' as const,
    attributes: {
      title: { en: 'X' },
      altTitles: [],
      description: {},
      originalLanguage: 'ja',
      status: 'ongoing' as const,
      year: null,
      contentRating: 'safe' as const,
      tags: [],
    },
    relationships: [],
  };

  it('descrizione vuota → stringa vuota', () => {
    expect(mapManga(minimal).syn).toBe('');
  });
  it('autore mancante → "Sconosciuto"', () => {
    expect(mapManga(minimal).author).toBe('Sconosciuto');
  });
  it('rating/follows mancanti → null', () => {
    expect(mapManga(minimal).ratingScore).toBeNull();
    expect(mapManga(minimal).followedCount).toBeNull();
  });
  it('jp vuoto se nessuna fonte ja', () => {
    expect(mapManga(minimal).jp).toBe('');
  });
  it('genres array vuoto se nessun tag', () => {
    expect(mapManga(minimal).genres).toEqual([]);
  });
});
```

- [ ] **Step 2: Run tests**

```bash
npx vitest run src/services/mangadex/__tests__/mappers.test.ts
```
Atteso: 5 nuovi test verdi (totale ~19).

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "test(mappers): aggiunge edge case su risposte API parziali"
```

---

## Phase C — State stores + hooks (Tasks 10-12)

### Task 10: Zustand stores (UI + library) con persist e test

**Files:**
- Create: `src/store/uiStore.ts`, `src/store/libraryStore.ts`
- Test: `src/store/__tests__/libraryStore.test.ts`, `src/store/__tests__/uiStore.test.ts`

- [ ] **Step 1: src/store/uiStore.ts**

```ts
// src/store/uiStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ReadingDirection } from '@/types/manga';

export type ThemeMode = 'system' | 'light' | 'dark';

interface ToastEntry { id: string; message: string; jp?: string }

interface UiState {
  theme: ThemeMode;                                      // persisted
  readerZoom: number;                                    // persisted
  readerDirectionOverride: ReadingDirection | null;      // persisted
  readerFocus: boolean;                                  // NOT persisted
  searchOpen: boolean;                                   // NOT persisted
  toast: ToastEntry | null;                              // NOT persisted

  setTheme: (t: ThemeMode) => void;
  cycleTheme: () => void;
  setZoom: (delta: number) => void;
  resetZoom: () => void;
  setDirectionOverride: (d: ReadingDirection | null) => void;
  toggleFocus: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  pushToast: (message: string, jp?: string) => void;
  dismissToast: () => void;
}

const ZOOM_MIN = 0.6;
const ZOOM_MAX = 2.0;
const clampZoom = (z: number) => Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, z));

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: 'system',
      readerZoom: 1,
      readerDirectionOverride: null,
      readerFocus: false,
      searchOpen: false,
      toast: null,

      setTheme: (t) => set({ theme: t }),
      cycleTheme: () =>
        set((s) => ({
          theme: s.theme === 'system' ? 'light' : s.theme === 'light' ? 'dark' : 'system',
        })),
      setZoom: (delta) => set((s) => ({ readerZoom: clampZoom(s.readerZoom + delta) })),
      resetZoom: () => set({ readerZoom: 1 }),
      setDirectionOverride: (d) => set({ readerDirectionOverride: d }),
      toggleFocus: () => set((s) => ({ readerFocus: !s.readerFocus })),
      openSearch: () => set({ searchOpen: true }),
      closeSearch: () => set({ searchOpen: false }),
      pushToast: (message, jp) =>
        set({ toast: { id: crypto.randomUUID(), message, jp } }),
      dismissToast: () => set({ toast: null }),
    }),
    {
      name: 'yomi:ui',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        theme: s.theme,
        readerZoom: s.readerZoom,
        readerDirectionOverride: s.readerDirectionOverride,
      }),
    },
  ),
);
```

- [ ] **Step 2: src/store/libraryStore.ts**

```ts
// src/store/libraryStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface ProgressEntry {
  lastChapterId: string;
  lastPage: number;
  updatedAt: string;
}

interface LibraryState {
  savedIds: string[];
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
      version: 1,
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
```

- [ ] **Step 3: Test libraryStore**

```ts
// src/store/__tests__/libraryStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useLibraryStore } from '../libraryStore';

describe('libraryStore', () => {
  beforeEach(() => {
    useLibraryStore.setState({ savedIds: [], progress: {} });
    localStorage.clear();
  });

  it('add inserisce un id', () => {
    useLibraryStore.getState().add('a');
    expect(useLibraryStore.getState().savedIds).toEqual(['a']);
  });
  it('add non duplica', () => {
    const { add } = useLibraryStore.getState();
    add('a'); add('a');
    expect(useLibraryStore.getState().savedIds).toEqual(['a']);
  });
  it('remove rimuove', () => {
    useLibraryStore.setState({ savedIds: ['a', 'b'] });
    useLibraryStore.getState().remove('a');
    expect(useLibraryStore.getState().savedIds).toEqual(['b']);
  });
  it('toggle inverte presenza', () => {
    const { toggle } = useLibraryStore.getState();
    toggle('a');
    expect(useLibraryStore.getState().savedIds).toEqual(['a']);
    toggle('a');
    expect(useLibraryStore.getState().savedIds).toEqual([]);
  });
  it('isInLibrary risponde correttamente', () => {
    useLibraryStore.setState({ savedIds: ['a'] });
    expect(useLibraryStore.getState().isInLibrary('a')).toBe(true);
    expect(useLibraryStore.getState().isInLibrary('b')).toBe(false);
  });
  it('setProgress salva entry con timestamp', () => {
    useLibraryStore.getState().setProgress('m1', 'c1', 5);
    const p = useLibraryStore.getState().progress['m1'];
    expect(p).toMatchObject({ lastChapterId: 'c1', lastPage: 5 });
    expect(p.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}/);
  });
  it('getProgress null se assente', () => {
    expect(useLibraryStore.getState().getProgress('xxx')).toBeNull();
  });
  it('clearProgress rimuove solo l\'entry indicata', () => {
    const s = useLibraryStore.getState();
    s.setProgress('a', 'c', 1);
    s.setProgress('b', 'c', 2);
    s.clearProgress('a');
    expect(useLibraryStore.getState().progress).toEqual(
      expect.objectContaining({ b: expect.any(Object) }),
    );
    expect(useLibraryStore.getState().progress.a).toBeUndefined();
  });
});
```

- [ ] **Step 4: Test uiStore**

```ts
// src/store/__tests__/uiStore.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { useUiStore } from '../uiStore';

describe('uiStore', () => {
  beforeEach(() => {
    useUiStore.setState({
      theme: 'system', readerZoom: 1, readerDirectionOverride: null,
      readerFocus: false, searchOpen: false, toast: null,
    });
    localStorage.clear();
  });

  it('cycleTheme: system → light → dark → system', () => {
    const { cycleTheme } = useUiStore.getState();
    cycleTheme(); expect(useUiStore.getState().theme).toBe('light');
    cycleTheme(); expect(useUiStore.getState().theme).toBe('dark');
    cycleTheme(); expect(useUiStore.getState().theme).toBe('system');
  });
  it('setZoom clampa a [0.6, 2.0]', () => {
    const { setZoom } = useUiStore.getState();
    setZoom(2); expect(useUiStore.getState().readerZoom).toBe(2);
    setZoom(0.5); expect(useUiStore.getState().readerZoom).toBe(2);
    setZoom(-3); expect(useUiStore.getState().readerZoom).toBe(0.6);
  });
  it('resetZoom torna a 1', () => {
    const s = useUiStore.getState();
    s.setZoom(0.5); s.resetZoom();
    expect(useUiStore.getState().readerZoom).toBe(1);
  });
  it('toggleFocus inverte', () => {
    useUiStore.getState().toggleFocus();
    expect(useUiStore.getState().readerFocus).toBe(true);
    useUiStore.getState().toggleFocus();
    expect(useUiStore.getState().readerFocus).toBe(false);
  });
  it('pushToast crea entry con id univoco', () => {
    const { pushToast } = useUiStore.getState();
    pushToast('Hello', '挨');
    const t = useUiStore.getState().toast;
    expect(t?.message).toBe('Hello');
    expect(t?.jp).toBe('挨');
    expect(t?.id).toBeTruthy();
  });
});
```

- [ ] **Step 5: Run tests + tsc**

```bash
npx vitest run src/store/__tests__
npx tsc --noEmit
```
Atteso: ~13 test verdi, no TS errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(store): aggiunge libraryStore + uiStore Zustand con persist

- libraryStore: savedIds + progress persistito su localStorage
  (key yomi:library, version 1)
- uiStore: theme/zoom/direction persistiti, focus/search/toast volatili
  (key yomi:ui, version 1, partialize)
- 13 test verdi su attori chiave (add/remove/toggle, setProgress,
  cycleTheme, clamp zoom, toast)
EOF
)"
```

---

### Task 11: TanStack Query setup + server-state hooks

**Files:**
- Create: `src/hooks/useManga.ts`, `src/hooks/useMangaCatalog.ts`, `src/hooks/useChapters.ts`, `src/hooks/useChapterPages.ts`, `src/hooks/useTrending.ts`, `src/hooks/useNewReleases.ts`, `src/hooks/useSearch.ts`, `src/hooks/useTags.ts`
- Modify: `src/App.tsx` (provider QueryClient)

- [ ] **Step 1: src/hooks/useManga.ts**

```ts
// src/hooks/useManga.ts
import { useQuery } from '@tanstack/react-query';
import { getManga } from '@/services/mangadex';
import type { Manga } from '@/types/manga';

export function useManga(id: string | undefined) {
  return useQuery<Manga>({
    queryKey: ['manga', id],
    queryFn: () => getManga(id!),
    enabled: Boolean(id),
    staleTime: 60 * 60 * 1000,         // 1h
    gcTime: 24 * 60 * 60 * 1000,       // 24h
  });
}
```

- [ ] **Step 2: src/hooks/useMangaCatalog.ts**

```ts
// src/hooks/useMangaCatalog.ts
import { useQuery } from '@tanstack/react-query';
import { listManga, type ListOptions, type ListResult } from '@/services/mangadex';

/**
 * @param enabled — quando false, salta la query (utile per evitare di fare
 * GET /manga senza filtri se opts.ids è un array vuoto, che restituirebbe
 * tutto il catalogo)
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

- [ ] **Step 3: src/hooks/useChapters.ts**

```ts
// src/hooks/useChapters.ts
import { useQuery } from '@tanstack/react-query';
import { listChapters } from '@/services/mangadex';

export function useChapters(mangaId: string | undefined, limit = 100, offset = 0) {
  return useQuery({
    queryKey: ['chapters', mangaId, limit, offset],
    queryFn: () => listChapters(mangaId!, limit, offset),
    enabled: Boolean(mangaId),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
```

- [ ] **Step 4: src/hooks/useChapterPages.ts**

```ts
// src/hooks/useChapterPages.ts
import { useQuery } from '@tanstack/react-query';
import { getChapterPages } from '@/services/mangadex';
import type { ChapterPages } from '@/types/manga';

export function useChapterPages(chapterId: string | undefined) {
  return useQuery<ChapterPages>({
    queryKey: ['chapter-pages', chapterId],
    queryFn: () => getChapterPages(chapterId!),
    enabled: Boolean(chapterId),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
```

- [ ] **Step 5: src/hooks/useTrending.ts**

```ts
// src/hooks/useTrending.ts
import { useQuery } from '@tanstack/react-query';
import { listTrending } from '@/services/mangadex';

export function useTrending(limit = 5) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: () => listTrending(limit),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
  });
}
```

- [ ] **Step 6: src/hooks/useNewReleases.ts**

```ts
// src/hooks/useNewReleases.ts
import { useQuery } from '@tanstack/react-query';
import { listNewReleases } from '@/services/mangadex';

export function useNewReleases(limit = 12) {
  return useQuery({
    queryKey: ['new-releases', limit],
    queryFn: () => listNewReleases(limit),
    staleTime: 5 * 60 * 1000,
    gcTime: 60 * 60 * 1000,
  });
}
```

- [ ] **Step 7: src/hooks/useSearch.ts**

```ts
// src/hooks/useSearch.ts
import { useEffect, useState } from 'react';
import { useQuery, keepPreviousData } from '@tanstack/react-query';
import { searchManga } from '@/services/mangadex';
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

- [ ] **Step 8: src/hooks/useTags.ts**

```ts
// src/hooks/useTags.ts
import { useQuery } from '@tanstack/react-query';
import { listTags } from '@/services/mangadex';

export function useTags() {
  return useQuery({
    queryKey: ['tags'],
    queryFn: listTags,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
```

- [ ] **Step 9: src/App.tsx — wire QueryClient + smoke**

```tsx
// src/App.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTrending } from '@/hooks/useTrending';

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false, staleTime: 60_000 },
  },
});

function TrendingSmoke() {
  const { data, isLoading, error } = useTrending(3);
  if (isLoading) return <div className="font-mono text-sm text-text-tertiary">Caricamento…</div>;
  if (error)     return <div className="text-vermilion">{String(error)}</div>;
  return (
    <ul className="space-y-2">
      {data?.map((m) => (
        <li key={m.id} className="font-mono text-sm">
          {m.title} <span className="text-text-tertiary">— {m.jp || '—'}</span>
        </li>
      ))}
    </ul>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card max-w-md w-full">
          <div className="text-xs font-mono text-vermilion uppercase tracking-widest mb-1">読 · Yomi</div>
          <h1 className="font-serif text-3xl text-text-primary mb-4">Hooks OK</h1>
          <TrendingSmoke />
        </div>
      </div>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 10: Verifica visuale**

```bash
npm run dev
```
Apri `http://localhost:5173`. Atteso: titolo "Hooks OK", lista di 3 manga reali da MangaDex (cached da TanStack Query). Refresh: caricamento istantaneo dalla cache se entro 1h.

- [ ] **Step 11: Build + tsc**

```bash
npx tsc --noEmit
npm run build
```

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(hooks): aggiunge server-state hooks via TanStack Query

- useManga, useMangaCatalog, useChapters, useChapterPages,
  useTrending, useNewReleases, useSearch (debounced 300ms), useTags
- staleTime e gcTime per-query come da spec §8.4
- App.tsx wrappato in QueryClientProvider; smoke con 3 trending live
EOF
)"
```

---

### Task 12: Local-state hooks (theme, library, progress, direction, keyboard, prefetch, reduced-motion, toast)

**Files:**
- Create: `src/hooks/useTheme.ts`, `src/hooks/useLibrary.ts`, `src/hooks/useReadingProgress.ts`, `src/hooks/useReadingDirection.ts`, `src/hooks/useKeyboard.ts`, `src/hooks/usePrefetchPage.ts`, `src/hooks/usePrefersReducedMotion.ts`, `src/hooks/useToast.ts`

- [ ] **Step 1: src/hooks/useTheme.ts**

```ts
// src/hooks/useTheme.ts — applica .dark a <html> in base a uiStore.theme
import { useEffect } from 'react';
import { useUiStore } from '@/store/uiStore';

export function useTheme() {
  const theme = useUiStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');

    const apply = () => {
      const wantDark =
        theme === 'dark' || (theme === 'system' && mq.matches);
      root.classList.toggle('dark', wantDark);
    };

    apply();
    if (theme === 'system') {
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  return { theme, setTheme: useUiStore.getState().setTheme, cycleTheme: useUiStore.getState().cycleTheme };
}
```

- [ ] **Step 2: src/hooks/useLibrary.ts**

```ts
// src/hooks/useLibrary.ts
import { useLibraryStore } from '@/store/libraryStore';

export function useLibrary() {
  const savedIds = useLibraryStore((s) => s.savedIds);
  const toggle = useLibraryStore((s) => s.toggle);
  const isInLibrary = (id: string) => savedIds.includes(id);
  return { savedIds, toggle, isInLibrary };
}
```

- [ ] **Step 3: src/hooks/useReadingProgress.ts**

```ts
// src/hooks/useReadingProgress.ts
import { useEffect, useMemo, useRef } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import { debounce } from '@/lib/debounce';
import { PROGRESS_DEBOUNCE_MS } from '@/lib/constants';

export function useReadingProgress(mangaId: string | undefined) {
  const setProgress = useLibraryStore((s) => s.setProgress);
  const progress = useLibraryStore((s) =>
    mangaId ? s.progress[mangaId] : undefined,
  );

  const debouncedSave = useMemo(
    () =>
      debounce<(chapterId: string, page: number) => void>(
        (chapterId, page) => mangaId && setProgress(mangaId, chapterId, page),
        PROGRESS_DEBOUNCE_MS,
      ),
    [mangaId, setProgress],
  );
  const ref = useRef(debouncedSave);
  ref.current = debouncedSave;

  // Flush in caso di unmount
  useEffect(() => () => ref.current.flush(), []);

  return {
    progress: progress ?? null,
    save: (chapterId: string, page: number) => debouncedSave(chapterId, page),
    flush: () => debouncedSave.flush(),
  };
}
```

- [ ] **Step 4: src/hooks/useReadingDirection.ts**

```ts
// src/hooks/useReadingDirection.ts
import { useUiStore } from '@/store/uiStore';
import type { Manga, ReadingDirection } from '@/types/manga';

export function useReadingDirection(manga: Pick<Manga, 'originalLanguage'> | undefined): ReadingDirection {
  const override = useUiStore((s) => s.readerDirectionOverride);
  if (override) return override;
  if (!manga) return 'rtl';
  return manga.originalLanguage === 'ja' ? 'rtl' : 'ltr';
}
```

- [ ] **Step 5: src/hooks/useKeyboard.ts**

```ts
// src/hooks/useKeyboard.ts
import { useEffect } from 'react';

type Handler = (e: KeyboardEvent) => void;

/** Registers a keydown handler; key check left to caller. */
export function useKeyboard(handler: Handler, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handler, enabled]);
}
```

- [ ] **Step 6: src/hooks/usePrefetchPage.ts**

```ts
// src/hooks/usePrefetchPage.ts — preload images via <link rel="preload">
import { useEffect } from 'react';

export function usePrefetchPage(urls: string[] | undefined, currentIdx: number, ahead = 2) {
  useEffect(() => {
    if (!urls || !urls.length) return;
    const links: HTMLLinkElement[] = [];
    for (let i = 1; i <= ahead; i++) {
      const url = urls[currentIdx + i];
      if (!url) continue;
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.appendChild(link);
      links.push(link);
    }
    return () => {
      for (const l of links) {
        if (l.parentNode) l.parentNode.removeChild(l);
      }
    };
  }, [urls, currentIdx, ahead]);
}
```

- [ ] **Step 7: src/hooks/usePrefersReducedMotion.ts**

```ts
// src/hooks/usePrefersReducedMotion.ts
import { useEffect, useState } from 'react';

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() =>
    typeof window === 'undefined'
      ? false
      : window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = () => setReduced(mq.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reduced;
}
```

- [ ] **Step 8: src/hooks/useToast.ts**

```ts
// src/hooks/useToast.ts
import { useUiStore } from '@/store/uiStore';

export function useToast() {
  const push = useUiStore((s) => s.pushToast);
  const dismiss = useUiStore((s) => s.dismissToast);
  return { push, dismiss };
}
```

- [ ] **Step 9: tsc check**

```bash
npx tsc --noEmit
```
Atteso: nessun errore.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "$(cat <<'EOF'
feat(hooks): aggiunge local-state hooks (theme, library, progress, direction, keyboard, prefetch, reduced-motion, toast)

- useTheme: matchMedia listener su 'system', applica .dark su <html>
- useLibrary: selettori da libraryStore
- useReadingProgress: setter debounced 800ms, flush on unmount
- useReadingDirection: deriva da originalLanguage o uiStore.override
- useKeyboard: handler keydown registrato globalmente
- usePrefetchPage: <link rel=preload> per le pagine successive
- usePrefersReducedMotion: matchMedia reattivo
- useToast: wrapper su uiStore
EOF
)"
```

---

## Phase D — UI primitives (Tasks 13-16)

### Task 13: Button + IconButton

**Files:**
- Create: `src/components/ui/Button.tsx`, `src/components/ui/IconButton.tsx`

- [ ] **Step 1: src/components/ui/Button.tsx**

```tsx
// src/components/ui/Button.tsx
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'ghost' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: LucideIcon;
  rightIcon?: LucideIcon;
  children: ReactNode;
}

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-4 text-[13px] gap-2',
  md: 'h-11 px-5 text-sm gap-2.5',
  lg: 'h-14 px-7 text-base gap-3',
};

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-text-primary text-bg shadow-[0_8px_18px_-10px_rgb(var(--text-primary)/0.6)] ' +
    'hover:bg-vermilion-d hover:shadow-[0_14px_28px_-10px_rgb(var(--vermilion)/0.5)]',
  ghost:
    'bg-transparent text-text-primary hover:bg-text-primary/5',
  outline:
    'bg-transparent text-text-primary border border-text-primary/20 ' +
    'hover:border-text-primary hover:bg-surface-1',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', leftIcon: LeftIcon, rightIcon: RightIcon, className, children, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      whileHover={{ y: -2 }}
      whileTap={{ y: 0, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'inline-flex items-center justify-center rounded-full font-semibold tracking-tight',
        'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-50 disabled:pointer-events-none',
        sizes[size], variants[variant], className,
      )}
      {...rest}
    >
      {LeftIcon && <LeftIcon className="h-4 w-4" strokeWidth={2.2} aria-hidden />}
      <span>{children}</span>
      {RightIcon && <RightIcon className="h-4 w-4" strokeWidth={2.2} aria-hidden />}
    </motion.button>
  );
});
```

- [ ] **Step 2: src/components/ui/IconButton.tsx**

```tsx
// src/components/ui/IconButton.tsx
import { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/cn';

interface IconButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  icon: LucideIcon;
  label: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'default' | 'vermilion';
}

const sizes = {
  sm: 'h-8 w-8 [&_svg]:h-4 [&_svg]:w-4',
  md: 'h-10 w-10 [&_svg]:h-[18px] [&_svg]:w-[18px]',
  lg: 'h-12 w-12 [&_svg]:h-5 [&_svg]:w-5',
};

const tones = {
  default: 'text-text-secondary hover:text-text-primary hover:bg-text-primary/5',
  vermilion: 'text-vermilion bg-vermilion/10 hover:bg-vermilion/20',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, size = 'md', tone = 'default', className, ...rest },
  ref,
) {
  return (
    <motion.button
      ref={ref}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.92 }}
      transition={{ duration: 0.15 }}
      className={cn(
        'inline-grid place-items-center rounded-full transition-colors',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-vermilion focus-visible:ring-offset-2 focus-visible:ring-offset-bg',
        'disabled:opacity-40 disabled:pointer-events-none',
        sizes[size], tones[tone], className,
      )}
      {...rest}
    >
      <Icon strokeWidth={2.2} aria-hidden />
    </motion.button>
  );
});
```

- [ ] **Step 3: Smoke visivo (sostituisci App.tsx temporaneamente)**

```tsx
// src/App.tsx
import { Play, Search, Plus, Heart } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';

export default function App() {
  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="rounded-lg bg-surface-1 px-8 py-6 shadow-card max-w-md w-full space-y-6">
        <h1 className="font-serif text-2xl text-text-primary">UI primitives</h1>
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="md" leftIcon={Play}>Riprendi</Button>
          <Button variant="outline" size="md" leftIcon={Search}>Esplora</Button>
          <Button variant="ghost" size="sm">Vedi tutti →</Button>
        </div>
        <div className="flex items-center gap-2">
          <IconButton icon={Plus} label="Aggiungi" />
          <IconButton icon={Heart} label="Mi piace" tone="vermilion" />
        </div>
      </div>
    </div>
  );
}
```

```bash
npm run dev
```
Atteso: 3 bottoni con varianti, 2 icon button. Hover lift su Button, tap scale su IconButton.

- [ ] **Step 4: Reverti App.tsx allo smoke "Hooks OK" del Task 11**

(ripristinare il codice del Task 11 Step 9 — non lasciare lo smoke UI committato)

- [ ] **Step 5: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(ui): aggiunge Button (3 varianti × 3 size) e IconButton con micro-interazioni Framer Motion"
```

---

### Task 14: Pill + Badge + Skeleton + DropCap + AnimatedNumber

**Files:**
- Create: `src/components/ui/Pill.tsx`, `src/components/ui/Badge.tsx`, `src/components/ui/Skeleton.tsx`, `src/components/ui/DropCap.tsx`, `src/components/ui/AnimatedNumber.tsx`

- [ ] **Step 1: src/components/ui/Pill.tsx**

```tsx
// src/components/ui/Pill.tsx
import { type ReactNode, type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface PillProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'default' | 'vermilion' | 'matcha' | 'ink';
  size?: 'sm' | 'md';
  children: ReactNode;
}

const tones = {
  default: 'bg-text-primary/5 text-text-secondary hover:bg-surface-1 hover:text-text-primary',
  vermilion: 'bg-vermilion text-bg',
  matcha: 'bg-matcha/15 text-matcha',
  ink: 'bg-text-primary text-bg',
};

const sizes = {
  sm: 'px-2.5 py-1 text-[11px]',
  md: 'px-3.5 py-1.5 text-xs',
};

export function Pill({ tone = 'default', size = 'md', className, children, ...rest }: PillProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full transition-colors',
        'border border-transparent',
        tones[tone], sizes[size], className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 2: src/components/ui/Badge.tsx**

```tsx
// src/components/ui/Badge.tsx
import { type HTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: 'vermilion' | 'matcha' | 'gold';
}

const tones = {
  vermilion: 'bg-vermilion text-bg',
  matcha: 'bg-matcha text-bg',
  gold: 'bg-gold text-bg',
};

export function Badge({ tone = 'vermilion', className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums',
        tones[tone], className,
      )}
      {...rest}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 3: src/components/ui/Skeleton.tsx**

```tsx
// src/components/ui/Skeleton.tsx
import { type HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  rounded?: 'sm' | 'md' | 'lg' | 'full';
}

const rounded = {
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  full: 'rounded-full',
};

export function Skeleton({ className, rounded: r = 'md', ...rest }: SkeletonProps) {
  return (
    <div
      className={cn(
        'bg-[linear-gradient(90deg,rgb(var(--surface-2))_0%,rgb(var(--surface-1))_50%,rgb(var(--surface-2))_100%)]',
        'bg-[length:200%_100%] animate-shimmer',
        rounded[r], className,
      )}
      aria-hidden
      {...rest}
    />
  );
}
```

- [ ] **Step 4: src/components/ui/DropCap.tsx**

```tsx
// src/components/ui/DropCap.tsx — capolettera vermilion
import type { ReactNode } from 'react';

interface DropCapProps { children: ReactNode }

export function DropCap({ children }: DropCapProps) {
  return (
    <span className="font-serif text-vermilion font-bold text-[3.4em] leading-[0.9] float-left mr-2 mb-[-2px] mt-1.5">
      {children}
    </span>
  );
}
```

- [ ] **Step 5: src/components/ui/AnimatedNumber.tsx**

```tsx
// src/components/ui/AnimatedNumber.tsx — count-up al mount
import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  duration?: number;       // ms
  format?: (n: number) => string;
}

export function AnimatedNumber({ value, duration = 1200, format }: AnimatedNumberProps) {
  const [n, setN] = useState(0);
  const startTs = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const step = (t: number) => {
      if (startTs.current === null) startTs.current = t;
      const elapsed = t - startTs.current;
      const p = Math.min(1, elapsed / duration);
      // ease out cubic
      const eased = 1 - Math.pow(1 - p, 3);
      setN(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);

  return <>{format ? format(n) : n.toLocaleString('it-IT')}</>;
}
```

- [ ] **Step 6: tsc check + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(ui): aggiunge Pill, Badge, Skeleton (shimmer), DropCap, AnimatedNumber"
```

---

### Task 15: CoverImage (smart loading/error/fallback)

**Files:**
- Create: `src/components/ui/CoverImage.tsx`

- [ ] **Step 1: src/components/ui/CoverImage.tsx**

```tsx
// src/components/ui/CoverImage.tsx
import { useState, useMemo, type ImgHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { coverUrlFor, type CoverSize } from '@/services/mangadex';
import type { Manga } from '@/types/manga';
import { cn } from '@/lib/cn';
import { Skeleton } from './Skeleton';

interface CoverImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  manga: Pick<Manga, 'id' | 'coverFile' | 'title' | 'jp' | 'genres'>;
  size: CoverSize;
  rounded?: string;
}

/**
 * Picks a single kanji to display as fallback.
 * Priority: first char of jp title → first char of title.
 */
function fallbackKanji(manga: Pick<Manga, 'jp' | 'title'>): string {
  if (manga.jp && manga.jp.length > 0) return manga.jp[0]!;
  if (manga.title && manga.title.length > 0) return manga.title[0]!;
  return '読';
}

/** Stable color picked by manga.id hash, from a curated palette. */
function fallbackHue(id: string): number {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 360;
}

export function CoverImage({ manga, size, rounded = 'rounded-md', className, ...rest }: CoverImageProps) {
  const url = useMemo(() => coverUrlFor(manga, size), [manga, size]);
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

- [ ] **Step 2: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "$(cat <<'EOF'
feat(ui): aggiunge CoverImage (smart, fallback gradient + kanji)

- Sceglie 256/512 in base a size (sm/md/lg/xl)
- Skeleton shimmer durante load, fade-in al loaded (Framer Motion)
- Fallback gradient per id-stabile + kanji da jp[0] || title[0] || '読'
- loading="lazy" + decoding="async" out of the box
EOF
)"
```

---

### Task 16: Toast (provider + animazione Framer Motion)

**Files:**
- Create: `src/components/ui/Toast.tsx`

- [ ] **Step 1: src/components/ui/Toast.tsx**

```tsx
// src/components/ui/Toast.tsx
import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';

const AUTO_DISMISS_MS = 2400;

export function ToastViewport() {
  const toast = useUiStore((s) => s.toast);
  const dismiss = useUiStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(dismiss, AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[300] pointer-events-none">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ y: 80, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 30, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-full bg-text-primary text-bg shadow-lift px-5 py-3 text-[13.5px] font-medium flex items-center gap-2.5 whitespace-nowrap max-w-[90vw]"
          >
            {toast.jp && (
              <span className="font-jp font-bold text-vermilion-l">{toast.jp}</span>
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
```

- [ ] **Step 2: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(ui): aggiunge ToastViewport guidato da uiStore con AnimatePresence (auto-dismiss 2.4s)"
```

---

## Phase E — Layout + Routing (Tasks 17-19)

### Task 17: Logo + ThemeToggle + SideNav + GenrePills + AdblockCard + Sidebar

**Files:**
- Create: `src/components/layout/Logo.tsx`, `src/components/layout/ThemeToggle.tsx`, `src/components/layout/SideNav.tsx`, `src/components/layout/GenrePills.tsx`, `src/components/layout/AdblockCard.tsx`, `src/components/layout/Sidebar.tsx`

- [ ] **Step 1: src/components/layout/Logo.tsx**

```tsx
// src/components/layout/Logo.tsx
import { Link } from 'react-router-dom';

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-3 px-1 pb-3.5 border-b border-dashed border-text-primary/10">
      <div className="relative w-[46px] h-[46px] bg-vermilion rounded-md grid place-items-center -rotate-2 shadow-[0_6px_16px_-8px_rgb(var(--vermilion)/0.6)]">
        <span className="absolute inset-[3px] border border-bg/30 rounded-sm pointer-events-none" />
        <span className="font-jp text-bg text-[22px] font-extrabold -tracking-[0.02em] drop-shadow-[0_1px_0_rgba(0,0,0,0.15)]">読</span>
      </div>
      <div>
        <div className="font-serif text-[22px] font-bold -tracking-[0.02em] text-text-primary">Yomi</div>
        <div className="font-mono text-[11px] text-text-tertiary tracking-[0.05em]">読み · v1.0</div>
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: src/components/layout/ThemeToggle.tsx**

```tsx
// src/components/layout/ThemeToggle.tsx
import { Monitor, Sun, Moon } from 'lucide-react';
import { useTheme } from '@/hooks/useTheme';
import { IconButton } from '@/components/ui/IconButton';

export function ThemeToggle() {
  const { theme, cycleTheme } = useTheme();
  const Icon = theme === 'system' ? Monitor : theme === 'light' ? Sun : Moon;
  const label = `Tema: ${theme === 'system' ? 'sistema' : theme === 'light' ? 'chiaro' : 'scuro'}`;
  return <IconButton icon={Icon} label={label} onClick={cycleTheme} />;
}
```

- [ ] **Step 3: src/components/layout/SideNav.tsx**

```tsx
// src/components/layout/SideNav.tsx
import { NavLink, type NavLinkProps } from 'react-router-dom';
import { Home, Library, TrendingUp, Sparkles, Clock, type LucideIcon } from 'lucide-react';
import { useLibrary } from '@/hooks/useLibrary';
import { Badge } from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

interface ItemDef { to: NavLinkProps['to']; label: string; icon: LucideIcon; badge?: number }

export function SideNav() {
  const { savedIds } = useLibrary();
  const items: ItemDef[] = [
    { to: '/',         label: 'Catalogo',     icon: Home },
    { to: '/library',  label: 'Libreria',     icon: Library, badge: savedIds.length },
    { to: '/?trending', label: 'Tendenze',    icon: TrendingUp },
    { to: '/?new',      label: 'Nuove uscite', icon: Sparkles },
    { to: '/?history',  label: 'Cronologia',   icon: Clock },
  ];

  return (
    <nav className="flex flex-col gap-0.5">
      {items.map(({ to, label, icon: Icon, badge }) => (
        <NavLink
          key={label}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
              isActive
                ? 'bg-surface-1 text-text-primary font-semibold shadow-[0_4px_12px_-4px_rgb(var(--text-primary)/0.10)]'
                : 'text-text-secondary hover:bg-text-primary/5 hover:text-text-primary',
            )
          }
        >
          {({ isActive }) => (
            <>
              <span
                className={cn(
                  'absolute left-[-18px] top-1/2 -translate-y-1/2 w-[3px] h-[22px] rounded-r bg-vermilion transition-opacity',
                  isActive ? 'opacity-100' : 'opacity-0',
                )}
                aria-hidden
              />
              <Icon className={cn('h-[17px] w-[17px]', isActive ? 'text-vermilion' : 'opacity-70')} strokeWidth={2} />
              <span>{label}</span>
              {Boolean(badge && badge > 0) && (
                <Badge className="ml-auto" tone="vermilion">{badge}</Badge>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
```

- [ ] **Step 4: src/components/layout/GenrePills.tsx**

```tsx
// src/components/layout/GenrePills.tsx
import { Pill } from '@/components/ui/Pill';

const GENRES = ['Shōnen', 'Seinen', 'Shōjo', 'Slice of Life', 'Fantasy', 'Horror', 'Mecha'];

export function GenrePills() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="text-[11px] font-semibold text-text-tertiary tracking-[0.12em] uppercase px-1.5">
        Generi
      </div>
      <div className="flex flex-wrap gap-1.5 px-1">
        {GENRES.map((g) => (
          <Pill key={g} size="sm" className="cursor-pointer">{g}</Pill>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: src/components/layout/AdblockCard.tsx**

```tsx
// src/components/layout/AdblockCard.tsx — decorativo (vedi spec §3 e §10.2)
import { Shield } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';

export function AdblockCard() {
  return (
    <div className="relative overflow-hidden rounded-lg p-3.5 bg-surface-1 border border-matcha/20"
         style={{ background: 'radial-gradient(circle at 0% 0%, rgb(var(--matcha) / 0.18), transparent 60%), rgb(var(--surface-1))' }}>
      <div className="flex items-center gap-1.5 text-xs font-semibold text-matcha tracking-[0.05em] uppercase mb-2.5">
        <Shield className="h-3.5 w-3.5" strokeWidth={2} />
        Privacy &amp; Ads
      </div>
      <div className="mb-2.5">
        <div className="font-serif text-[28px] font-bold leading-none -tracking-[0.02em] text-text-primary">
          <AnimatedNumber value={12847} />
        </div>
        <div className="text-[11px] text-text-tertiary mt-1">richieste bloccate questo mese</div>
      </div>
      <div className="h-1.5 rounded-full bg-text-primary/[0.06] overflow-hidden mb-2.5">
        <div className="h-full bg-[linear-gradient(90deg,rgb(var(--matcha)),rgb(var(--gold))_70%,rgb(var(--vermilion)))]" style={{ width: '78%' }} />
      </div>
      <div className="flex flex-col gap-1.5 text-[11.5px] text-text-secondary">
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-vermilion" />Tracker</div>
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-gold" />Pop-up</div>
        <div className="flex items-center gap-2"><i className="h-1.5 w-1.5 rounded-full bg-matcha" />Banner</div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: src/components/layout/Sidebar.tsx**

```tsx
// src/components/layout/Sidebar.tsx
import { Logo } from './Logo';
import { SideNav } from './SideNav';
import { GenrePills } from './GenrePills';
import { AdblockCard } from './AdblockCard';
import { ThemeToggle } from './ThemeToggle';

export function Sidebar() {
  return (
    <aside className="hidden lg:flex flex-col gap-[18px] py-6 px-[18px] border-r border-text-primary/[0.06] overflow-y-auto bg-[linear-gradient(180deg,rgb(var(--surface-1))_0%,rgb(var(--surface-2))_100%)]">
      <Logo />
      <SideNav />
      <div className="h-px bg-text-primary/[0.08]" />
      <GenrePills />
      <div className="h-px bg-text-primary/[0.08]" />
      <div className="mt-auto">
        <AdblockCard />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[11px] text-text-tertiary tracking-[0.05em]">Tema</span>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
```

- [ ] **Step 7: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(layout): aggiunge Sidebar (Logo, SideNav, GenrePills, AdblockCard, ThemeToggle)"
```

---

### Task 18: BottomNav (mobile) + AppShell + ReaderLayout

**Files:**
- Create: `src/components/layout/BottomNav.tsx`, `src/components/layout/AppShell.tsx`, `src/components/layout/ReaderLayout.tsx`

- [ ] **Step 1: src/components/layout/BottomNav.tsx**

```tsx
// src/components/layout/BottomNav.tsx — versione mobile
import { NavLink } from 'react-router-dom';
import { Home, Library, TrendingUp, Search, type LucideIcon } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/lib/cn';

interface ItemDef { to?: string; label: string; icon: LucideIcon; onClick?: () => void }

export function BottomNav() {
  const openSearch = useUiStore((s) => s.openSearch);
  const items: ItemDef[] = [
    { to: '/',        label: 'Home',     icon: Home },
    { to: '/library', label: 'Libreria', icon: Library },
    { to: '/',        label: 'Trend',    icon: TrendingUp },
    { label: 'Cerca', icon: Search, onClick: openSearch },
  ];
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-1/95 backdrop-blur border-t border-text-primary/10 px-3 py-2 grid grid-cols-4 gap-2">
      {items.map(({ to, label, icon: Icon, onClick }, i) =>
        onClick || !to ? (
          <button
            key={i}
            onClick={onClick}
            className="flex flex-col items-center gap-1 py-1 text-text-secondary hover:text-text-primary"
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="text-[10px] font-medium">{label}</span>
          </button>
        ) : (
          <NavLink
            key={i}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center gap-1 py-1 transition-colors',
                isActive ? 'text-vermilion' : 'text-text-secondary hover:text-text-primary',
              )
            }
          >
            <Icon className="h-5 w-5" strokeWidth={2} />
            <span className="text-[10px] font-medium">{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  );
}
```

- [ ] **Step 2: src/components/layout/AppShell.tsx**

```tsx
// src/components/layout/AppShell.tsx — sidebar + main + AnimatePresence
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { ToastViewport } from '@/components/ui/Toast';
import { routeTransition } from '@/lib/motion';
import { useTheme } from '@/hooks/useTheme';

export function AppShell() {
  const location = useLocation();
  useTheme(); // applica .dark a <html>

  return (
    <div className="grid lg:grid-cols-[240px_1fr] xl:grid-cols-[280px_1fr] min-h-screen">
      <Sidebar />
      <main className="overflow-x-hidden pb-20 lg:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={routeTransition}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav />
      <ToastViewport />
    </div>
  );
}
```

- [ ] **Step 3: src/components/layout/ReaderLayout.tsx**

```tsx
// src/components/layout/ReaderLayout.tsx — fullscreen, no sidebar
import { Outlet } from 'react-router-dom';
import { useTheme } from '@/hooks/useTheme';
import { ToastViewport } from '@/components/ui/Toast';

export function ReaderLayout() {
  useTheme();
  return (
    <div className="fixed inset-0 bg-black flex flex-col z-40">
      <Outlet />
      <ToastViewport />
    </div>
  );
}
```

- [ ] **Step 4: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(layout): aggiunge BottomNav (mobile), AppShell e ReaderLayout"
```

---

### Task 19: Router + NotFoundPage + placeholder pages

**Files:**
- Create: `src/pages/HomePage.tsx`, `src/pages/LibraryPage.tsx`, `src/pages/MangaDetailPage.tsx`, `src/pages/ReaderPage.tsx`, `src/pages/NotFoundPage.tsx`
- Modify: `src/App.tsx` (router config)

- [ ] **Step 1: 5 placeholder pages (un file alla volta)**

```tsx
// src/pages/HomePage.tsx
export default function HomePage() {
  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <div className="font-mono text-[11.5px] text-vermilion uppercase tracking-[0.14em] mb-2">特集</div>
      <h1 className="font-serif text-5xl font-semibold -tracking-[0.03em]">Catalogo</h1>
      <p className="mt-4 text-text-secondary">Home placeholder — implementata nei task successivi.</p>
    </div>
  );
}
```

```tsx
// src/pages/LibraryPage.tsx
export default function LibraryPage() {
  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <div className="font-mono text-[11.5px] text-vermilion uppercase tracking-[0.14em] mb-2">本棚</div>
      <h1 className="font-serif text-5xl font-semibold -tracking-[0.03em]">La mia libreria</h1>
      <p className="mt-4 text-text-secondary">Library placeholder.</p>
    </div>
  );
}
```

```tsx
// src/pages/MangaDetailPage.tsx
import { useParams } from 'react-router-dom';

export default function MangaDetailPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <h1 className="font-serif text-3xl">Detail · {id}</h1>
      <p className="mt-2 text-text-secondary">Detail placeholder.</p>
    </div>
  );
}
```

```tsx
// src/pages/ReaderPage.tsx
import { useParams } from 'react-router-dom';

export default function ReaderPage() {
  const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();
  return (
    <div className="flex-1 grid place-items-center text-bg/70">
      <div className="text-center">
        <div className="font-jp text-6xl text-vermilion mb-4">読</div>
        <div className="font-mono text-sm">Reader placeholder</div>
        <div className="font-mono text-xs text-bg/40 mt-2">{mangaId} · {chapterId}</div>
      </div>
    </div>
  );
}
```

```tsx
// src/pages/NotFoundPage.tsx
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen grid place-items-center px-6">
      <div className="text-center max-w-md">
        <div className="font-jp text-[140px] leading-none text-vermilion mb-4">無</div>
        <h1 className="font-serif text-3xl font-semibold mb-2">Pagina non trovata</h1>
        <p className="text-text-secondary mb-6">La pagina che cerchi non esiste, o non è disponibile in italiano.</p>
        <Link to="/">
          <Button variant="primary" leftIcon={Home}>Torna alla home</Button>
        </Link>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: src/App.tsx con BrowserRouter**

```tsx
// src/App.tsx
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { lazy, Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { ReaderLayout } from '@/components/layout/ReaderLayout';

const HomePage = lazy(() => import('@/pages/HomePage'));
const LibraryPage = lazy(() => import('@/pages/LibraryPage'));
const MangaDetailPage = lazy(() => import('@/pages/MangaDetailPage'));
const ReaderPage = lazy(() => import('@/pages/ReaderPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

const qc = new QueryClient({
  defaultOptions: {
    queries: { retry: 2, refetchOnWindowFocus: false, staleTime: 60_000 },
  },
});

function PageFallback() {
  return <div className="p-9 font-mono text-sm text-text-tertiary">読 · Caricamento…</div>;
}

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route index            element={<HomePage />} />
              <Route path="library"   element={<LibraryPage />} />
              <Route path="manga/:id" element={<MangaDetailPage />} />
            </Route>
            <Route element={<ReaderLayout />}>
              <Route path="reader/:mangaId/:chapterId" element={<ReaderPage />} />
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
```

- [ ] **Step 3: Verifica visuale**

```bash
npm run dev
```

Naviga manualmente:
- `/` → "Catalogo" + sidebar visibile su desktop
- `/library` → "La mia libreria"
- `/manga/abc` → "Detail · abc"
- `/reader/m/c` → schermo nero con kanji 読 (fullscreen, niente sidebar)
- `/something` → pagina 無 con bottone "Torna alla home"

Test responsive: stringi la finestra sotto 1024px → sidebar sparisce, appare BottomNav in basso.

- [ ] **Step 4: Test theme toggle**

Sulla home, click sul toggle theme nella sidebar (icona Monitor/Sun/Moon). Atteso: cicla system→light→dark→system e i colori cambiano. Refresh: il tema persiste.

- [ ] **Step 5: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(routing): aggiunge BrowserRouter, code splitting per route, layout switching

- AppShell wrappa /, /library, /manga/:id (con sidebar)
- ReaderLayout wrappa /reader/:mangaId/:chapterId (fullscreen)
- NotFoundPage Yomi-styled con kanji 無
- React.lazy + Suspense per ogni page chunk
- Smoke verificato: navigation, theme toggle persistito, responsive
  (sidebar↔BottomNav a 1024px)
EOF
)"
```

---

## Phase F — Home (Tasks 20-22)

### Task 20: Hero (Hero, HeroCovers, HeroMeta)

**Files:**
- Create: `src/data/featuredHero.ts`, `src/components/home/HeroCovers.tsx`, `src/components/home/HeroMeta.tsx`, `src/components/home/Hero.tsx`

- [ ] **Step 1: src/data/featuredHero.ts**

I 3 ID sono dei manga noti su MangaDex. Se la query non li trova, si fa fallback a top trending.

```ts
// src/data/featuredHero.ts — 3 manga curati per la hero (con fallback)
export const FEATURED_IDS = [
  'd1c0d3f9-f359-467c-8474-0b2ea8e06f3d', // Vagabond
  '801513ba-a712-498c-8f57-cae55b38cc92', // Berserk
  'a1c7c817-4e59-43b7-9365-09675a149a6f', // One Piece
];

export const FEATURED_STAMPS: Record<number, string> = {
  0: '朱',
  1: '闇',
  2: '海',
};
```

- [ ] **Step 2: src/components/home/HeroCovers.tsx**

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
  const featured = useMangaCatalog({ ids: FEATURED_IDS, limit: 3 });
  const trending = useTrending(3);

  // fallback: se i FEATURED_IDS non tornano nulla (es. non disponibili in IT), usa top trending
  const list: Manga[] =
    featured.data && featured.data.data.length > 0
      ? featured.data.data.slice(0, 3)
      : (trending.data ?? []).slice(0, 3);

  if (!list.length) return null;

  return (
    <div className="relative h-[460px] [perspective:1200px]">
      {list.map((m, i) => {
        const pos = POSITIONS[i] ?? POSITIONS[0];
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

- [ ] **Step 3: src/components/home/HeroMeta.tsx**

```tsx
// src/components/home/HeroMeta.tsx
import { motion } from 'framer-motion';
import { AnimatedNumber } from '@/components/ui/AnimatedNumber';

interface HeroMetaProps { totalManga: number | undefined }

export function HeroMeta({ totalManga }: HeroMetaProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="flex items-center gap-6"
    >
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-2xl font-semibold -tracking-[0.02em]">
          {totalManga ? <AnimatedNumber value={totalManga} /> : '—'}
        </span>
        <span className="text-[11.5px] text-text-tertiary tracking-[0.04em] uppercase">opere</span>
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

- [ ] **Step 4: src/components/home/Hero.tsx**

```tsx
// src/components/home/Hero.tsx
import { useNavigate, Link } from 'react-router-dom';
import { Play, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { lineRise } from '@/lib/motion';
import { useLibraryStore } from '@/store/libraryStore';
import { useManga } from '@/hooks/useManga';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';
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
  const { data: lastManga } = useManga(lastMangaId);

  const catalog = useMangaCatalog({ limit: 1 });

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
        <span>In primo piano · settimana del 7 maggio</span>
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
            Un browser dedicato alla lettura. Catalogo italiano, mirror auto-rilevati, ad-blocker integrato. Solo le pagine che vuoi leggere.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap gap-3 mb-9"
          >
            <Button variant="primary" leftIcon={Play} onClick={onPrimary}>
              {lastManga && lastEntry
                ? `Riprendi da ${lastManga.title} — Cap. ${lastEntry.lastChapterId.slice(0, 4)}`
                : 'Esplora il catalogo'}
            </Button>
            <Button variant="outline" leftIcon={Search} onClick={openSearch}>
              Cerca opere
            </Button>
            <Link to="/library">
              <Button variant="ghost">La mia libreria →</Button>
            </Link>
          </motion.div>

          <HeroMeta totalManga={catalog.data?.total} />
        </div>

        <HeroCovers />
      </div>
    </header>
  );
}
```

- [ ] **Step 5: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "$(cat <<'EOF'
feat(home): aggiunge Hero (titolo line-rise, CTA dinamica, HeroCovers, HeroMeta)

- HeroCovers: 3 cover ruotate animate stagger; usa FEATURED_IDS,
  fallback su top trending se non disponibili in IT
- HeroMeta: opere reali da catalog.total via AnimatedNumber
- CTA principale: 'Riprendi…' se progress non vuoto, altrimenti
  'Esplora il catalogo' (scroll alla shelf trending)
EOF
)"
```

---

### Task 21: Shelf + cards (ContinueCard, TrendingCard, NewItem, GenreCard)

**Files:**
- Create: `src/components/home/Shelf.tsx`, `src/components/home/ContinueCard.tsx`, `src/components/home/TrendingCard.tsx`, `src/components/home/NewItem.tsx`, `src/components/home/GenreCard.tsx`

- [ ] **Step 1: src/components/home/Shelf.tsx**

```tsx
// src/components/home/Shelf.tsx
import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { stagger, fadeUp } from '@/lib/motion';

interface ShelfProps {
  id?: string;
  eyebrow: string;
  title: string;
  more?: ReactNode;
  children: ReactNode;
  hideIfEmpty?: boolean;
  isEmpty?: boolean;
}

export function Shelf({ id, eyebrow, title, more, children, hideIfEmpty, isEmpty }: ShelfProps) {
  if (hideIfEmpty && isEmpty) return null;
  return (
    <motion.section
      id={id}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
      variants={stagger(0.06)}
      className="mb-14"
    >
      <motion.div variants={fadeUp} className="flex items-end justify-between gap-6 mb-5">
        <div>
          <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-1.5">
            {eyebrow}
          </div>
          <h2 className="font-serif text-[32px] font-semibold -tracking-[0.025em] leading-[1.1] text-text-primary">
            {title}
          </h2>
        </div>
        {more}
      </motion.div>
      {children}
    </motion.section>
  );
}

export function ShelfGrid({ children, cols }: { children: ReactNode; cols: string }) {
  return <div className={`grid gap-4 ${cols}`}>{children}</div>;
}

export const StaggeredItem = motion.div;
```

- [ ] **Step 2: src/components/home/ContinueCard.tsx**

```tsx
// src/components/home/ContinueCard.tsx
//
// La home non conosce il totale capitoli per ogni manga, quindi non
// mostriamo una "% letta" finta. Mostriamo invece capitolo + pagina
// raggiunti, e una barra che rappresenta visivamente la presenza di
// progresso (riempita ~80% sempre, decorativa). In MangaDetailPage
// conosceremo il totale e potremo mostrare un'eventuale percentuale
// reale.
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import type { Manga } from '@/types/manga';
import { fadeUp } from '@/lib/motion';

interface ContinueCardProps {
  manga: Manga;
  chapterId: string;
  chapterNumber: string;     // es. "142" — passato dalla home (vedi Task 22)
  page: number;
  lastReadLabel: string;
}

export function ContinueCard({ manga, chapterId, chapterNumber, page, lastReadLabel }: ContinueCardProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link
        to={`/reader/${manga.id}/${chapterId}?page=${page}`}
        className="group grid grid-cols-[100px_1fr] gap-[18px] p-4 bg-surface-1 rounded-lg border border-text-primary/[0.05] transition-all hover:-translate-y-0.5 hover:shadow-card hover:border-text-primary/10 relative overflow-hidden"
      >
        <CoverImage manga={manga} size="md" className="w-[100px] h-[140px] shadow-paper rounded-md" />
        <div className="flex flex-col justify-between min-w-0">
          <div>
            <div className="text-[11px] text-vermilion font-semibold tracking-[0.08em] uppercase mb-1">
              {lastReadLabel}
            </div>
            <div className="font-serif text-[19px] font-semibold -tracking-[0.02em] leading-[1.2] truncate">
              {manga.title}
            </div>
            <div className="text-[13px] text-text-secondary mt-1 truncate">
              Cap. {chapterNumber} · pag. {page} · {manga.author}
            </div>
          </div>
          <div className="space-y-3">
            <div className="h-1 bg-text-primary/10 rounded-full overflow-hidden">
              <div className="h-full w-[80%] bg-[linear-gradient(90deg,rgb(var(--vermilion)),rgb(var(--gold)))] rounded-full" aria-hidden />
            </div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-vermilion">
              Continua <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" strokeWidth={2.4} />
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
```

- [ ] **Step 3: src/components/home/TrendingCard.tsx**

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
            {manga.ratingScore != null && (
              <>
                <span className="text-vermilion font-semibold">★ {manga.ratingScore.toFixed(1)}</span>
                <span className="w-[3px] h-[3px] bg-text-tertiary rounded-full" />
              </>
            )}
            <span>{manga.genres[0] ?? '—'}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
```

- [ ] **Step 4: src/components/home/NewItem.tsx**

```tsx
// src/components/home/NewItem.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { fadeUp } from '@/lib/motion';
import type { Manga, Chapter } from '@/types/manga';

interface NewItemProps { manga: Manga; chapter: Chapter }

function formatRelative(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const m = Math.floor(diff / 60_000);
  if (m < 60) return `${m}m fa`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h fa`;
  const dd = Math.floor(h / 24);
  if (dd < 7) return `${dd}g fa`;
  return d.toLocaleDateString('it-IT', { day: '2-digit', month: 'short' });
}

export function NewItem({ manga, chapter }: NewItemProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link
        to={`/manga/${manga.id}`}
        className="grid grid-cols-[60px_1fr_auto] gap-3.5 p-3 pl-3 pr-4 bg-surface-1 rounded-md border border-text-primary/[0.05] items-center hover:bg-surface-2 hover:border-text-primary/10 hover:translate-x-0.5 transition-all"
      >
        <CoverImage manga={manga} size="sm" className="w-[60px] h-[80px] shadow-paper rounded-sm" />
        <div className="min-w-0">
          <div className="text-[10.5px] font-semibold text-vermilion tracking-[0.08em] uppercase mb-0.5">
            Nuovo capitolo
          </div>
          <div className="font-serif font-semibold text-[15px] -tracking-[0.015em] leading-tight truncate">
            {manga.title}
          </div>
          <div className="text-xs text-text-secondary mt-0.5">Cap. {chapter.number}</div>
        </div>
        <div className="text-[11px] text-text-tertiary font-mono whitespace-nowrap">
          {formatRelative(chapter.publishAt)}
        </div>
      </Link>
    </motion.div>
  );
}
```

- [ ] **Step 5: src/components/home/GenreCard.tsx**

```tsx
// src/components/home/GenreCard.tsx
import { motion } from 'framer-motion';
import { fadeUp } from '@/lib/motion';

interface GenreCardProps {
  kanji: string;
  name: string;
  count: number;
  bg: string;        // tailwind gradient classes
  kanjiBg: string;   // tailwind bg class
}

export function GenreCard({ kanji, name, count, bg, kanjiBg }: GenreCardProps) {
  return (
    <motion.button
      variants={fadeUp}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className={`grid grid-cols-[70px_1fr] gap-4 items-center p-[18px] pr-[22px] rounded-lg border border-text-primary/[0.06] cursor-pointer text-left ${bg}`}
    >
      <div className={`w-[70px] h-[70px] rounded-md grid place-items-center font-jp font-extrabold text-[38px] text-bg -tracking-[0.04em] ${kanjiBg}`}>
        {kanji}
      </div>
      <div className="flex flex-col gap-0.5">
        <span className="font-serif text-[19px] font-semibold -tracking-[0.015em] text-text-primary">{name}</span>
        <span className="text-xs text-text-tertiary">{count} opere</span>
      </div>
    </motion.button>
  );
}
```

- [ ] **Step 6: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(home): aggiunge Shelf riusabile + ContinueCard, TrendingCard, NewItem, GenreCard"
```

---

### Task 22: HomePage assembling

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: src/pages/HomePage.tsx — versione completa**

```tsx
// src/pages/HomePage.tsx
import { Link } from 'react-router-dom';
import { Hero } from '@/components/home/Hero';
import { Shelf, ShelfGrid } from '@/components/home/Shelf';
import { ContinueCard } from '@/components/home/ContinueCard';
import { TrendingCard } from '@/components/home/TrendingCard';
import { NewItem } from '@/components/home/NewItem';
import { GenreCard } from '@/components/home/GenreCard';
import { Skeleton } from '@/components/ui/Skeleton';
import { useTrending } from '@/hooks/useTrending';
import { useNewReleases } from '@/hooks/useNewReleases';
import { useLibraryStore } from '@/store/libraryStore';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';

const GENRES = [
  { kanji: '戦', name: 'Action',         count: 412, bg: 'bg-[linear-gradient(135deg,#FFE7DD,#FFCBB7)] dark:bg-[linear-gradient(135deg,#3a1a10,#5a2818)]', kanjiBg: 'bg-vermilion' },
  { kanji: '恋', name: 'Romance',        count: 268, bg: 'bg-[linear-gradient(135deg,#FCE4E8,#F4C8D2)] dark:bg-[linear-gradient(135deg,#3a1a25,#5a2535)]', kanjiBg: 'bg-[#C45878]' },
  { kanji: '謎', name: 'Mystery',        count: 187, bg: 'bg-[linear-gradient(135deg,#DDE3F0,#BFCAE2)] dark:bg-[linear-gradient(135deg,#1a2238,#2a3050)]', kanjiBg: 'bg-indigo' },
  { kanji: '日', name: 'Slice of Life',  count: 324, bg: 'bg-[linear-gradient(135deg,#E5EDD8,#C4D5A8)] dark:bg-[linear-gradient(135deg,#1f2a18,#2f4028)]', kanjiBg: 'bg-matcha' },
  { kanji: '怖', name: 'Horror',         count:  96, bg: 'bg-[linear-gradient(135deg,#DAD2C4,#B5A88F)] dark:bg-[linear-gradient(135deg,#2a2418,#3a3022)]', kanjiBg: 'bg-[#4A3E30]' },
  { kanji: '幻', name: 'Fantasy',        count: 301, bg: 'bg-[linear-gradient(135deg,#E5DDF0,#C8B8E0)] dark:bg-[linear-gradient(135deg,#1f1a2a,#2f2540)]', kanjiBg: 'bg-[#6A4A95]' },
];

const RECENT_LABELS: Record<number, string> = { 0: 'Oggi', 1: 'Ieri', 2: '2 giorni fa', 3: '3 giorni fa' };

export default function HomePage() {
  const trending = useTrending(5);
  const newRel = useNewReleases(6);
  const progressMap = useLibraryStore((s) => s.progress);

  const continueIds = Object.entries(progressMap)
    .sort(([, a], [, b]) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 4)
    .map(([id]) => id);

  const continueCatalog = useMangaCatalog(
    { ids: continueIds, limit: 4 },
    continueIds.length > 0,
  );
  const continueData = continueCatalog.data?.data ?? [];

  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <Hero />

      <Shelf
        eyebrow="続き · Continua"
        title="Stai leggendo"
        more={<Link to="/library" className="text-[13px] font-medium text-text-secondary hover:text-text-primary px-3 py-2 rounded-full border border-transparent hover:border-text-primary/10">Vedi tutti →</Link>}
        hideIfEmpty
        isEmpty={continueData.length === 0}
      >
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2">
          {continueData.map((m, i) => {
            const entry = progressMap[m.id]!;
            // chapterNumber è solo un'indicazione: usiamo i primi 4 char dell'id
            // come fallback (è un UUID), in alternativa si potrebbe fetchare
            // useChapters(m.id) e cercare entry.lastChapterId per il numero
            // reale, ma su 4 card massimo è overhead non giustificato in v1
            return (
              <ContinueCard
                key={m.id}
                manga={m}
                chapterId={entry.lastChapterId}
                chapterNumber={entry.lastChapterId.slice(0, 4)}
                page={entry.lastPage}
                lastReadLabel={RECENT_LABELS[i] ?? 'Recente'}
              />
            );
          })}
        </ShelfGrid>
      </Shelf>

      <Shelf id="home-trending" eyebrow="人気 · In tendenza" title="Cosa legge l'Italia">
        <ShelfGrid cols="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
          {trending.isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i}>
                  <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
                  <Skeleton className="h-4 w-2/3 mb-1.5" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              ))
            : (trending.data ?? []).map((m, i) => <TrendingCard key={m.id} manga={m} rank={i} />)}
        </ShelfGrid>
      </Shelf>

      <Shelf eyebrow="新作 · Novità" title="Capitoli appena pubblicati">
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2">
          {newRel.isLoading
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[104px] rounded-md" />)
            : (newRel.data ?? [])
                .filter((e) => e.manga)
                .map((e) => <NewItem key={e.chapter.id} manga={e.manga!} chapter={e.chapter} />)}
        </ShelfGrid>
      </Shelf>

      <Shelf eyebrow="ジャンル · Generi" title="Esplora per atmosfera">
        <ShelfGrid cols="grid-cols-1 md:grid-cols-2 xl:grid-cols-3">
          {GENRES.map((g) => <GenreCard key={g.name} {...g} />)}
        </ShelfGrid>
      </Shelf>

      <footer className="flex items-center gap-[18px] py-6 mt-6 border-t border-dashed border-text-primary/[0.14]">
        <div className="w-11 h-11 bg-vermilion text-bg rounded-md grid place-items-center font-jp font-bold text-[22px] -rotate-[4deg] shrink-0">朱</div>
        <div className="text-[13px] text-text-secondary leading-[1.5]">
          <strong className="text-text-primary">Yomi</strong> — un browser per leggere, non per essere distratti.
          <br />
          Sorgente: <span className="font-mono text-[11.5px] inline-block px-2.5 py-0.5 bg-surface-1 border border-text-primary/[0.08] rounded-full">api.mangadex.org</span>
        </div>
      </footer>
    </div>
  );
}
```

- [ ] **Step 2: Verifica visuale**

```bash
npm run dev
```
Apri `http://localhost:5173`. Atteso:
- Hero con titolo "Le storie / che camminano (vermilion italic) / con te." animato linea-per-linea
- 3 cover ruotate dei top trending (o featured se disponibili in IT)
- Continue shelf nascosta (libreria vuota al primo avvio)
- Trending shelf con 5 cover reali ranked 1-5
- Nuove uscite con 6 capitoli reali
- 6 genre cards colorate
- Footer con stamp 朱

Hover sulla cover trending: lifta. Hover sulle cover hero: ruota a 0°.

- [ ] **Step 3: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(home): assemblea HomePage con dati reali da MangaDex

- Hero + 4 shelf (Continue / Trending / New / Genres)
- "Stai leggendo" si nasconde se libraryStore.progress vuoto
- Skeleton shimmer per loading state delle shelf
- Dati live: trending (followedCount desc), new (publishAt desc), tutti
  filtrati IT
EOF
)"
```

---

## Phase G — Detail (Tasks 23-24)

### Task 23: DetailHero + SynopsisBlock + InfoGrid + TagRow

**Files:**
- Create: `src/components/detail/DetailHero.tsx`, `src/components/detail/SynopsisBlock.tsx`, `src/components/detail/InfoGrid.tsx`, `src/components/detail/TagRow.tsx`

- [ ] **Step 1: src/components/detail/DetailHero.tsx**

```tsx
// src/components/detail/DetailHero.tsx
import { useNavigate } from 'react-router-dom';
import { Play, Plus, Check, Share2, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { CoverImage } from '@/components/ui/CoverImage';
import { useLibraryStore } from '@/store/libraryStore';
import { useToast } from '@/hooks/useToast';
import type { Manga } from '@/types/manga';

interface DetailHeroProps {
  manga: Manga;
  totalChapters: number;
  firstChapterId: string | null;
}

export function DetailHero({ manga, totalChapters, firstChapterId }: DetailHeroProps) {
  const navigate = useNavigate();
  const isInLibrary = useLibraryStore((s) => s.isInLibrary(manga.id));
  const toggleLib = useLibraryStore((s) => s.toggle);
  const progress = useLibraryStore((s) => s.progress[manga.id] ?? null);
  const { push } = useToast();

  const stamp = manga.jp[0] ?? manga.title[0] ?? '読';

  const onPrimary = () => {
    if (progress) {
      navigate(`/reader/${manga.id}/${progress.lastChapterId}?page=${progress.lastPage}`);
    } else if (firstChapterId) {
      navigate(`/reader/${manga.id}/${firstChapterId}?page=1`);
    }
  };

  const onToggleLibrary = () => {
    toggleLib(manga.id);
    if (isInLibrary) {
      push(`"${manga.title}" rimosso dalla libreria`);
    } else {
      push(`"${manga.title}" aggiunto alla libreria`, '本棚');
    }
  };

  return (
    <div className="relative grid md:grid-cols-[280px_1fr] gap-9 mb-11 pb-9 border-b border-dashed border-text-primary/[0.14]">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative"
      >
        <CoverImage manga={manga} size="xl" rounded="rounded-lg" className="w-full md:w-[280px] h-[400px] shadow-lift" />
        <span className="absolute -top-3 -right-3 w-14 h-14 bg-vermilion text-bg rounded-lg grid place-items-center font-jp font-bold text-[26px] rotate-6 shadow-[0_6px_16px_-4px_rgb(var(--vermilion)/0.5)] z-[4]">
          {stamp}
        </span>
      </motion.div>

      <div className="flex flex-col pt-2">
        <div className="inline-flex items-center gap-2 text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase mb-2.5">
          <span className="font-jp font-bold tracking-normal">{manga.genres[0] ?? '—'}</span>
          <span>·</span><span>{manga.year ?? '—'}</span>
          <span>·</span><span>{manga.status === 'ongoing' ? 'In corso' : manga.status === 'completed' ? 'Completato' : manga.status === 'hiatus' ? 'In pausa' : 'Cancellato'}</span>
        </div>

        {manga.jp && (
          <div className="font-jp font-medium text-base text-text-secondary mb-1 tracking-[0.02em]">
            {manga.jp}
          </div>
        )}

        <h1 className="font-serif text-[clamp(36px,4.4vw,56px)] font-semibold -tracking-[0.03em] leading-none mb-3 text-text-primary">
          {manga.title}
        </h1>

        <div className="text-[14.5px] text-text-secondary mb-[18px]">
          di <strong className="text-text-primary font-semibold">{manga.author}</strong>
          {manga.artist && manga.artist !== manga.author && <> · disegni <strong className="text-text-primary font-semibold">{manga.artist}</strong></>}
        </div>

        <div className="flex flex-wrap gap-7 mb-6 px-[22px] py-4 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
          {manga.ratingScore != null && (
            <div className="flex flex-col gap-0.5">
              <span className="font-serif text-[22px] font-semibold -tracking-[0.02em] text-vermilion">★ {manga.ratingScore.toFixed(1)}</span>
              <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Voto</span>
            </div>
          )}
          <div className="w-px bg-text-primary/10" />
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">{totalChapters}</span>
            <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Capitoli</span>
          </div>
          {manga.followedCount != null && (
            <>
              <div className="w-px bg-text-primary/10" />
              <div className="flex flex-col gap-0.5">
                <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">
                  {manga.followedCount.toLocaleString('it-IT')}
                </span>
                <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Follower</span>
              </div>
            </>
          )}
          <div className="w-px bg-text-primary/10" />
          <div className="flex flex-col gap-0.5">
            <span className="font-serif text-[22px] font-semibold -tracking-[0.02em]">{manga.year ?? '—'}</span>
            <span className="text-[11px] text-text-tertiary tracking-[0.04em] uppercase">Anno</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 mt-auto">
          <Button variant="primary" leftIcon={Play} onClick={onPrimary} disabled={!firstChapterId}>
            {progress ? `Continua dal Cap. ${progress.lastChapterId.slice(0, 4)}` : firstChapterId ? 'Inizia a leggere' : 'Nessun capitolo IT'}
          </Button>
          <Button
            variant="outline"
            leftIcon={isInLibrary ? Check : Plus}
            onClick={onToggleLibrary}
            className={isInLibrary ? 'bg-matcha text-bg border-matcha hover:!bg-matcha hover:!text-bg' : ''}
          >
            {isInLibrary ? 'Nella libreria' : 'Aggiungi alla libreria'}
          </Button>
          <IconButton icon={Share2} label="Condividi" />
          <IconButton icon={Download} label="Scarica capitolo" />
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: src/components/detail/SynopsisBlock.tsx**

```tsx
// src/components/detail/SynopsisBlock.tsx
import { DropCap } from '@/components/ui/DropCap';

interface SynopsisBlockProps { syn: string }

export function SynopsisBlock({ syn }: SynopsisBlockProps) {
  if (!syn) return null;
  const first = syn[0]!;
  const rest = syn.slice(1);
  return (
    <div className="mb-7">
      <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-2.5">
        あらすじ · Sinossi
      </div>
      <p className="text-[15px] leading-[1.7] text-text-secondary max-w-[56ch]">
        <DropCap>{first}</DropCap>
        {rest}
      </p>
    </div>
  );
}
```

- [ ] **Step 3: src/components/detail/InfoGrid.tsx**

```tsx
// src/components/detail/InfoGrid.tsx
import type { Manga } from '@/types/manga';

interface InfoGridProps { manga: Manga }

const STATUS_LABEL: Record<Manga['status'], string> = {
  ongoing: 'In corso',
  completed: 'Completato',
  hiatus: 'In pausa',
  cancelled: 'Cancellato',
};

export function InfoGrid({ manga }: InfoGridProps) {
  const items: Array<[string, string, string?]> = [
    ['Autore', manga.author],
    ['Pubblicato', String(manga.year ?? '—')],
    ['Stato', STATUS_LABEL[manga.status], manga.status === 'completed' ? 'end' : 'live'],
    ['Lingua originale', manga.originalLanguage.toUpperCase()],
    ['Sorgente', 'mangadex.org', 'mono'],
    ['Lingua lettura', 'Italiano'],
  ];

  return (
    <div className="grid grid-cols-2 gap-3.5 mb-6 px-6 py-5 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
      {items.map(([k, v, kind]) => (
        <div key={k} className="flex flex-col gap-0.5">
          <span className="text-[11px] text-text-tertiary tracking-[0.06em] uppercase font-semibold">{k}</span>
          {kind === 'live' || kind === 'end' ? (
            <span className="text-[14px] font-medium flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${kind === 'live' ? 'bg-matcha animate-dot-glow' : 'bg-text-tertiary'}`} />
              {v}
            </span>
          ) : (
            <span className={`text-[14px] font-medium ${kind === 'mono' ? 'font-mono text-[13px]' : ''}`}>{v}</span>
          )}
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: src/components/detail/TagRow.tsx**

```tsx
// src/components/detail/TagRow.tsx
import { Pill } from '@/components/ui/Pill';

interface TagRowProps { genres: string[] }

export function TagRow({ genres }: TagRowProps) {
  if (!genres.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {genres.map((g) => (
        <Pill key={g} className="cursor-pointer hover:bg-text-primary hover:text-bg hover:border-text-primary">
          {g}
        </Pill>
      ))}
    </div>
  );
}
```

- [ ] **Step 5: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(detail): aggiunge DetailHero + SynopsisBlock (DropCap) + InfoGrid + TagRow"
```

---

### Task 24: ChapterList + ChapterRow + MangaDetailPage

**Files:**
- Create: `src/components/detail/ChapterRow.tsx`, `src/components/detail/ChapterList.tsx`
- Modify: `src/pages/MangaDetailPage.tsx`

- [ ] **Step 1: src/components/detail/ChapterRow.tsx**

```tsx
// src/components/detail/ChapterRow.tsx
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Chapter } from '@/types/manga';

interface ChapterRowProps {
  chapter: Chapter;
  mangaId: string;
  isCurrent: boolean;
  isRead: boolean;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const days = Math.floor(diff / 86_400_000);
  if (days === 0) return 'Oggi';
  if (days === 1) return 'Ieri';
  if (days < 7) return `${days}g fa`;
  if (days < 30) return `${Math.floor(days / 7)}set fa`;
  if (days < 365) return `${Math.floor(days / 30)}m fa`;
  return d.toLocaleDateString('it-IT', { year: 'numeric', month: 'short' });
}

export function ChapterRow({ chapter, mangaId, isCurrent, isRead }: ChapterRowProps) {
  const numLabel = chapter.number === 'Oneshot' ? 'OS' : chapter.number;
  return (
    <Link
      to={`/reader/${mangaId}/${chapter.id}?page=1`}
      className={cn(
        'group grid grid-cols-[60px_1fr_auto_28px] gap-3.5 items-center px-3.5 py-2.5 rounded-md transition-colors relative',
        isCurrent && 'bg-[linear-gradient(90deg,rgb(var(--vermilion)/0.10),transparent_70%)]',
        !isCurrent && 'hover:bg-text-primary/[0.04]',
      )}
    >
      {isCurrent && (
        <span className="absolute left-0 top-2 bottom-2 w-[3px] bg-vermilion rounded-r" aria-hidden />
      )}
      <span className={cn(
        'font-mono text-[12.5px] font-medium',
        isCurrent ? 'text-vermilion-d font-semibold' : isRead ? 'text-text-tertiary' : 'text-text-tertiary',
      )}>
        #{String(numLabel).padStart(3, '0')}
      </span>
      <div className="min-w-0">
        <div className={cn(
          'text-[14px] font-medium leading-[1.3] truncate',
          isCurrent && 'text-vermilion-d font-semibold',
          isRead && 'text-text-tertiary line-through decoration-text-primary/15',
        )}>
          Capitolo {chapter.number}{chapter.title ? ` — ${chapter.title}` : ''}
        </div>
        {chapter.volume && (
          <div className="text-[11px] text-text-tertiary mt-0.5">Vol. {chapter.volume}</div>
        )}
      </div>
      <div className={cn('text-[11.5px] font-mono whitespace-nowrap', isRead ? 'text-text-tertiary' : 'text-text-tertiary')}>
        {formatDate(chapter.publishAt)}
      </div>
      <div className={cn(
        'w-7 h-7 rounded-full grid place-items-center transition-colors',
        isCurrent ? 'text-vermilion' : 'text-text-tertiary group-hover:text-vermilion',
      )}>
        <ChevronRight className="h-3.5 w-3.5" strokeWidth={2.4} />
      </div>
    </Link>
  );
}
```

- [ ] **Step 2: src/components/detail/ChapterList.tsx**

```tsx
// src/components/detail/ChapterList.tsx
import { useMemo, useState } from 'react';
import { ArrowDownNarrowWide, ArrowUpWideNarrow } from 'lucide-react';
import { ChapterRow } from './ChapterRow';
import { Skeleton } from '@/components/ui/Skeleton';
import type { Chapter } from '@/types/manga';

interface ChapterListProps {
  chapters: Chapter[] | undefined;
  isLoading: boolean;
  mangaId: string;
  currentChapterId: string | null;
}

export function ChapterList({ chapters, isLoading, mangaId, currentChapterId }: ChapterListProps) {
  const [order, setOrder] = useState<'desc' | 'asc'>('desc');

  const sorted = useMemo(() => {
    if (!chapters) return [];
    const sortedAsc = [...chapters].sort((a, b) =>
      Number(a.number || 0) - Number(b.number || 0),
    );
    return order === 'asc' ? sortedAsc : sortedAsc.reverse();
  }, [chapters, order]);

  const currentIdx = currentChapterId
    ? sorted.findIndex((c) => c.id === currentChapterId)
    : -1;

  return (
    <div>
      <div className="flex items-end justify-between mb-4">
        <div>
          <div className="text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase font-mono mb-1">
            章 · Capitoli
          </div>
          <h3 className="font-serif text-[22px] font-semibold -tracking-[0.02em]">
            {chapters?.length ?? 0} capitoli disponibili
          </h3>
        </div>
        <button
          onClick={() => setOrder((o) => (o === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-medium text-text-secondary bg-surface-1 border border-text-primary/[0.08] rounded-full hover:text-text-primary hover:border-text-primary/20"
        >
          {order === 'desc' ? <ArrowDownNarrowWide className="h-3.5 w-3.5" /> : <ArrowUpWideNarrow className="h-3.5 w-3.5" />}
          {order === 'desc' ? 'Più recenti' : 'Più vecchi'}
        </button>
      </div>

      <div className="flex flex-col gap-1 max-h-[540px] overflow-y-auto p-2 bg-surface-1 rounded-lg border border-text-primary/[0.06]">
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-md" />)
        ) : sorted.length === 0 ? (
          <div className="p-6 text-center text-text-secondary text-sm">
            Nessun capitolo disponibile in italiano.
          </div>
        ) : (
          sorted.map((c, i) => (
            <ChapterRow
              key={c.id}
              chapter={c}
              mangaId={mangaId}
              isCurrent={c.id === currentChapterId}
              isRead={currentIdx >= 0 && (order === 'desc' ? i > currentIdx : i < currentIdx)}
            />
          ))
        )}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: src/pages/MangaDetailPage.tsx**

```tsx
// src/pages/MangaDetailPage.tsx
import { Link, useNavigate, useParams } from 'react-router-dom';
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

export default function MangaDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: manga, isLoading: loadingManga, error } = useManga(id);
  const { data: chaptersResp, isLoading: loadingChapters } = useChapters(id);
  const progress = useLibraryStore((s) => (id ? s.progress[id] : null));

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
  const firstChapterId = chapters[chapters.length - 1]?.id ?? null; // sorted desc, last = oldest = "start"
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

- [ ] **Step 4: Verifica visuale end-to-end**

```bash
npm run dev
```
1. Apri `http://localhost:5173/`. Click su una cover trending.
2. URL diventa `/manga/<id>`. Atteso: breadcrumb "Indietro", cover grande con stamp, titolo italiano, autore, sinossi (con DropCap vermilion), info grid, generi, lista capitoli reali in italiano.
3. Click "Aggiungi alla libreria". Atteso: bottone diventa matcha "Nella libreria", toast "本棚 'X' aggiunto alla libreria". Click di nuovo per rimuovere.
4. Click "Indietro". Atteso: torna alla home; la sidebar mostra il badge libreria aggiornato (1 se hai aggiunto).
5. Vai su `/library`. Atteso: ancora placeholder (sarà completata in Task 26).

- [ ] **Step 5: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(detail): MangaDetailPage completa con dati reali

- DetailHero con cover, stamp, stats, CTA dinamica (Continua/Inizia),
  toggle libreria con toast e badge sidebar che si aggiorna
- SynopsisBlock con DropCap vermilion
- InfoGrid + TagRow
- ChapterList con sort asc/desc, stato current/read derivato dal progress
- Skeleton state durante load
- Error state con kanji 失 se manga non trovato
EOF
)"
```

---

## Phase H — Search + Library (Tasks 25-26)

### Task 25: Search overlay (SearchBar + SearchResults + SearchOverlay con ⌘K)

**Files:**
- Create: `src/components/search/SearchBar.tsx`, `src/components/search/SearchResults.tsx`, `src/components/search/SearchOverlay.tsx`
- Modify: `src/components/layout/AppShell.tsx` (monta SearchOverlay e listener globale ⌘K)

- [ ] **Step 1: src/components/search/SearchBar.tsx**

```tsx
// src/components/search/SearchBar.tsx
import { Search as SearchIcon } from 'lucide-react';
import { type ChangeEventHandler, type RefObject } from 'react';

interface SearchBarProps {
  value: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
  inputRef: RefObject<HTMLInputElement | null>;
}

export function SearchBar({ value, onChange, inputRef }: SearchBarProps) {
  return (
    <div className="flex items-center gap-3.5 px-5 py-4 border-b border-text-primary/[0.06]">
      <SearchIcon className="h-[18px] w-[18px] text-text-tertiary" strokeWidth={2.2} />
      <input
        ref={inputRef}
        value={value}
        onChange={onChange}
        autoComplete="off"
        placeholder="Cerca tra il catalogo italiano…"
        className="flex-1 text-base font-medium bg-transparent border-0 outline-0 placeholder:text-text-tertiary/70"
      />
      <kbd className="font-mono text-[11px] px-2 py-0.5 bg-text-primary/[0.06] rounded text-text-secondary">ESC</kbd>
    </div>
  );
}
```

- [ ] **Step 2: src/components/search/SearchResults.tsx**

```tsx
// src/components/search/SearchResults.tsx
import { ChevronRight } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import { cn } from '@/lib/cn';
import type { Manga } from '@/types/manga';

interface SearchResultsProps {
  results: Manga[];
  query: string;
  isLoading: boolean;
  focusedIdx: number;
  onSelect: (m: Manga) => void;
  onHover: (idx: number) => void;
}

export function SearchResults({ results, query, isLoading, focusedIdx, onSelect, onHover }: SearchResultsProps) {
  if (query.trim() === '') {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-text-tertiary/70 mb-2">何</div>
        Inizia a digitare per cercare
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-vermilion mb-2 animate-pulse">読</div>
        Caricamento…
      </div>
    );
  }
  if (results.length === 0) {
    return (
      <div className="p-10 text-center text-text-tertiary text-[13.5px]">
        <div className="font-jp text-[28px] text-text-tertiary/70 mb-2">無</div>
        Nessun risultato per &ldquo;{query}&rdquo;
      </div>
    );
  }
  return (
    <div className="max-h-[420px] overflow-y-auto p-2">
      {results.map((m, i) => (
        <button
          key={m.id}
          onMouseEnter={() => onHover(i)}
          onClick={() => onSelect(m)}
          className={cn(
            'w-full grid grid-cols-[44px_1fr_auto] gap-3.5 items-center p-2 px-3 rounded-md text-left transition-colors',
            i === focusedIdx ? 'bg-vermilion/10' : 'hover:bg-vermilion/[0.07]',
          )}
        >
          <CoverImage manga={m} size="sm" className="w-11 h-[60px] rounded-sm shadow-paper" />
          <div className="min-w-0">
            <div className="font-serif font-semibold text-[15px] -tracking-[0.01em] leading-tight truncate">
              {m.title}
            </div>
            <div className="text-[11.5px] text-text-tertiary mt-0.5">
              {[m.jp, m.author, m.genres[0]].filter(Boolean).join(' · ')}
            </div>
          </div>
          <ChevronRight className={cn('h-4 w-4', i === focusedIdx ? 'text-vermilion' : 'text-text-tertiary')} />
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: src/components/search/SearchOverlay.tsx**

```tsx
// src/components/search/SearchOverlay.tsx
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';
import { useSearch } from '@/hooks/useSearch';
import { useKeyboard } from '@/hooks/useKeyboard';
import { SearchBar } from './SearchBar';
import { SearchResults } from './SearchResults';
import type { Manga } from '@/types/manga';

export function SearchOverlay() {
  const open = useUiStore((s) => s.searchOpen);
  const close = useUiStore((s) => s.closeSearch);
  const [query, setQuery] = useState('');
  const [focusedIdx, setFocusedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const { data: results = [], isLoading } = useSearch(query);

  useEffect(() => {
    if (open) {
      setQuery('');
      setFocusedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [open]);

  useEffect(() => { setFocusedIdx(0); }, [results]);

  const onSelect = (m: Manga) => {
    close();
    navigate(`/manga/${m.id}`);
  };

  useKeyboard((e) => {
    if (!open) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setFocusedIdx((i) => Math.min(results.length - 1, i + 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setFocusedIdx((i) => Math.max(0, i - 1)); }
    if (e.key === 'Enter') {
      e.preventDefault();
      const target = results[focusedIdx];
      if (target) onSelect(target);
    }
  }, open);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[200] bg-text-primary/50 backdrop-blur-md grid place-items-start justify-center pt-[12vh] px-4"
          onClick={(e) => { if (e.target === e.currentTarget) close(); }}
        >
          <motion.div
            initial={{ y: -12, scale: 0.97, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={{ y: -12, scale: 0.97, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[680px] bg-surface-1 rounded-lg shadow-deep overflow-hidden"
          >
            <SearchBar value={query} onChange={(e) => setQuery(e.target.value)} inputRef={inputRef} />
            <SearchResults
              results={results}
              query={query}
              isLoading={isLoading}
              focusedIdx={focusedIdx}
              onSelect={onSelect}
              onHover={setFocusedIdx}
            />
            <div className="flex gap-3.5 px-5 py-3 border-t border-text-primary/[0.06] bg-text-primary/[0.02] text-[11.5px] text-text-tertiary">
              <span>↑↓ naviga</span><span>↵ apri</span><span>⌘K chiudi</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
```

- [ ] **Step 4: Wire global ⌘K + montare SearchOverlay in AppShell**

Modifica `src/components/layout/AppShell.tsx` aggiungendo l'import e il listener globale:

```tsx
// src/components/layout/AppShell.tsx — versione aggiornata
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';
import { ToastViewport } from '@/components/ui/Toast';
import { SearchOverlay } from '@/components/search/SearchOverlay';
import { routeTransition } from '@/lib/motion';
import { useTheme } from '@/hooks/useTheme';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useUiStore } from '@/store/uiStore';

export function AppShell() {
  const location = useLocation();
  useTheme();

  const openSearch = useUiStore((s) => s.openSearch);
  const closeSearch = useUiStore((s) => s.closeSearch);
  const searchOpen = useUiStore((s) => s.searchOpen);

  useKeyboard((e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      searchOpen ? closeSearch() : openSearch();
    }
  });

  return (
    <div className="grid lg:grid-cols-[240px_1fr] xl:grid-cols-[280px_1fr] min-h-screen">
      <Sidebar />
      <main className="overflow-x-hidden pb-20 lg:pb-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={routeTransition}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <BottomNav />
      <ToastViewport />
      <SearchOverlay />
    </div>
  );
}
```

- [ ] **Step 5: Verifica visuale**

```bash
npm run dev
```
1. Premi ⌘K (o Ctrl+K). Atteso: overlay si apre con scale-in elegante, focus sull'input.
2. Digita "vagabond" o "berserk". Dopo 300ms (debounce) appare la lista filtrata.
3. ↑↓ naviga, Enter apre il dettaglio, ESC chiude.
4. Click sulla 4 icona del BottomNav (mobile <1024px) → apre la search.

- [ ] **Step 6: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(search): aggiunge overlay ⌘K con risultati live MangaDex

- SearchBar input + ESC kbd badge
- SearchResults con focus state, navigazione ↑↓/Enter, hover sync
- SearchOverlay AnimatePresence con backdrop-blur e scale-in
- Listener globale ⌘K wired in AppShell
- Empty/loading/no-results con kanji (何/読/無)
EOF
)"
```

---

### Task 26: Library page (LibraryToolbar + LibraryGrid + LibraryCard)

**Files:**
- Create: `src/components/library/LibraryToolbar.tsx`, `src/components/library/LibraryGrid.tsx`, `src/components/library/LibraryCard.tsx`
- Modify: `src/pages/LibraryPage.tsx`

- [ ] **Step 1: src/components/library/LibraryCard.tsx**

```tsx
// src/components/library/LibraryCard.tsx
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CoverImage } from '@/components/ui/CoverImage';
import { fadeUp } from '@/lib/motion';
import type { Manga } from '@/types/manga';

interface LibraryCardProps {
  manga: Manga;
  progress: number;       // 0..1
  status: 'reading' | 'completed' | 'unstarted';
}

const STATUS_LABEL: Record<LibraryCardProps['status'], string> = {
  reading: 'In corso',
  completed: 'Letto',
  unstarted: 'Da iniziare',
};

export function LibraryCard({ manga, progress, status }: LibraryCardProps) {
  return (
    <motion.div variants={fadeUp}>
      <Link to={`/manga/${manga.id}`} className="group relative block transition-transform hover:-translate-y-1">
        <div className="relative w-full aspect-[2/3] rounded-md overflow-hidden shadow-card mb-3">
          <CoverImage manga={manga} size="md" className="absolute inset-0" />
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-text-primary/85 text-bg text-[10.5px] font-semibold rounded-full backdrop-blur tracking-[0.04em]">
            {status === 'reading' ? `${Math.round(progress * 100)}%` : STATUS_LABEL[status]}
          </span>
          {progress > 0 && (
            <div className="absolute bottom-0 inset-x-0 h-1 bg-black/30">
              <div className="h-full bg-vermilion" style={{ width: `${progress * 100}%` }} />
            </div>
          )}
        </div>
        <div className="font-serif font-semibold text-[15px] -tracking-[0.015em] leading-tight mb-0.5 truncate">
          {manga.title}
        </div>
        <div className="text-[11.5px] text-text-tertiary truncate">
          {manga.author}
        </div>
      </Link>
    </motion.div>
  );
}
```

- [ ] **Step 2: src/components/library/LibraryToolbar.tsx**

```tsx
// src/components/library/LibraryToolbar.tsx
import { ListFilter } from 'lucide-react';
import { cn } from '@/lib/cn';

export type LibFilter = 'all' | 'reading' | 'completed' | 'unstarted';

interface LibraryToolbarProps {
  filter: LibFilter;
  onChange: (f: LibFilter) => void;
  total: number;
}

const TABS: Array<{ id: LibFilter; label: string }> = [
  { id: 'all',        label: 'Tutte' },
  { id: 'reading',    label: 'In corso' },
  { id: 'completed',  label: 'Completate' },
  { id: 'unstarted',  label: 'Da leggere' },
];

export function LibraryToolbar({ filter, onChange, total }: LibraryToolbarProps) {
  return (
    <div className="flex items-center gap-1.5 p-1.5 bg-surface-1 rounded-full border border-text-primary/[0.06] w-fit max-w-full overflow-x-auto">
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'px-4 py-2 text-[13px] font-medium rounded-full transition-colors whitespace-nowrap',
            filter === t.id
              ? 'bg-text-primary text-bg'
              : 'text-text-secondary hover:text-text-primary hover:bg-text-primary/[0.04]',
          )}
        >
          {t.label}
        </button>
      ))}
      <div className="w-px h-5.5 bg-text-primary/10 mx-1.5" />
      <button className="inline-flex items-center gap-1.5 px-4 py-2 text-[13px] font-medium text-text-secondary hover:text-text-primary rounded-full whitespace-nowrap">
        <ListFilter className="h-3.5 w-3.5" strokeWidth={2} />
        {total} opere
      </button>
    </div>
  );
}
```

- [ ] **Step 3: src/components/library/LibraryGrid.tsx**

```tsx
// src/components/library/LibraryGrid.tsx
import { motion } from 'framer-motion';
import { LibraryCard } from './LibraryCard';
import { stagger } from '@/lib/motion';
import type { Manga } from '@/types/manga';
import type { ProgressEntry } from '@/store/libraryStore';

export interface LibraryEntry {
  manga: Manga;
  progress: ProgressEntry | null;
}

interface LibraryGridProps { entries: LibraryEntry[] }

export function LibraryGrid({ entries }: LibraryGridProps) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={stagger(0.04)}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5"
    >
      {entries.map((e) => {
        const status = !e.progress
          ? 'unstarted' as const
          : 'reading' as const; // we don't know the total chapters → cap at 'reading'
        const pct = e.progress ? Math.min(1, e.progress.lastPage / 100) : 0;
        return <LibraryCard key={e.manga.id} manga={e.manga} progress={pct} status={status} />;
      })}
    </motion.div>
  );
}
```

> **Nota implementativa:** in `libraryStore` il `progress` non conosce il numero totale di capitoli, perciò la barra mostra una progress *del capitolo corrente* (page/100, capped 1). Quando in futuro vorremo una percentuale "globale" servirà persistere anche `chaptersTotal` o calcolarla via `useChapters`.

Aggiungi l'export del tipo `ProgressEntry` in `libraryStore`:

```ts
// in src/store/libraryStore.ts — esporta il tipo
export interface ProgressEntry {
  lastChapterId: string;
  lastPage: number;
  updatedAt: string;
}

interface LibraryState {
  // ... cambia il tipo del field per usare ProgressEntry
  progress: Record<string, ProgressEntry>;
  // ...
}
```

(Sostituisci la dichiarazione interna con `ProgressEntry`. Il resto del file è invariato.)

- [ ] **Step 4: src/pages/LibraryPage.tsx**

```tsx
// src/pages/LibraryPage.tsx
import { useMemo, useState } from 'react';
import { useLibraryStore } from '@/store/libraryStore';
import { useMangaCatalog } from '@/hooks/useMangaCatalog';
import { LibraryToolbar, type LibFilter } from '@/components/library/LibraryToolbar';
import { LibraryGrid, type LibraryEntry } from '@/components/library/LibraryGrid';
import { Skeleton } from '@/components/ui/Skeleton';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Search } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

export default function LibraryPage() {
  const savedIds = useLibraryStore((s) => s.savedIds);
  const progress = useLibraryStore((s) => s.progress);
  const { data, isLoading } = useMangaCatalog(
    { ids: savedIds, limit: 60 },
    savedIds.length > 0,
  );
  const openSearch = useUiStore((s) => s.openSearch);
  const [filter, setFilter] = useState<LibFilter>('all');

  const entries: LibraryEntry[] = useMemo(() => {
    if (!data) return [];
    return data.data.map((m) => ({ manga: m, progress: progress[m.id] ?? null }));
  }, [data, progress]);

  const filtered = useMemo(() => {
    if (filter === 'all') return entries;
    if (filter === 'reading')   return entries.filter((e) => e.progress != null);
    if (filter === 'unstarted') return entries.filter((e) => e.progress == null);
    return entries; // 'completed' richiederebbe sapere total chapters; in v1 trattato come empty
  }, [entries, filter]);

  return (
    <div className="px-9 py-9 max-w-[1280px] mx-auto">
      <header className="mb-8">
        <div className="font-mono text-[11.5px] font-semibold text-vermilion tracking-[0.14em] uppercase mb-2">
          本棚 · La mia libreria
        </div>
        <h1 className="font-serif text-[44px] font-semibold -tracking-[0.03em] mb-6 leading-none">
          {savedIds.length} {savedIds.length === 1 ? 'opera salvata' : 'opere salvate'}
        </h1>
        <LibraryToolbar filter={filter} onChange={setFilter} total={filtered.length} />
      </header>

      {savedIds.length === 0 ? (
        <div className="grid place-items-center text-center py-20">
          <div className="font-jp text-[100px] leading-none text-text-tertiary mb-4">無</div>
          <h2 className="font-serif text-2xl mb-2">La tua libreria è vuota</h2>
          <p className="text-text-secondary mb-6 max-w-md">
            Cerca un manga e aggiungilo alla libreria per ritrovarlo qui.
          </p>
          <div className="flex gap-3">
            <Button variant="primary" leftIcon={Search} onClick={openSearch}>Cerca un manga</Button>
            <Link to="/"><Button variant="outline">Torna al catalogo</Button></Link>
          </div>
        </div>
      ) : isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
              <Skeleton className="h-4 w-2/3 mb-1.5" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))}
        </div>
      ) : (
        <LibraryGrid entries={filtered} />
      )}
    </div>
  );
}
```

- [ ] **Step 5: Verifica visuale**

```bash
npm run dev
```
1. Vai su `/library`. Se la libreria è vuota: stato 無 con bottone "Cerca un manga".
2. Apri la search ⌘K, aggiungi 2-3 manga (vai sul detail e click "Aggiungi alla libreria"). Torna su `/library`.
3. Atteso: 5-col grid con cover, status pill, progress bar (se hai progress).
4. Tab "Tutte / In corso / Da leggere" filtrano correttamente.

- [ ] **Step 6: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(library): LibraryPage con grid 5-col, toolbar filtri, empty state

- LibraryCard con cover + status pill + progress bar
- LibraryToolbar tab Tutte/In corso/Completate/Da leggere
- Empty state Yomi-styled con kanji 無
- Skeleton state durante caricamento dei dettagli manga (useMangaCatalog
  con ids da libraryStore.savedIds)
- Esporta ProgressEntry da libraryStore
EOF
)"
```

---

## Phase I — Reader (Tasks 27-31)

### Task 27: Reader top bar + ZoomControls + DirectionToggle + FocusToggle + FullscreenToggle

**Files:**
- Create: `src/components/reader/ZoomControls.tsx`, `src/components/reader/DirectionToggle.tsx`, `src/components/reader/FocusToggle.tsx`, `src/components/reader/FullscreenToggle.tsx`, `src/components/reader/ReaderTopBar.tsx`

- [ ] **Step 1: src/components/reader/ZoomControls.tsx**

```tsx
// src/components/reader/ZoomControls.tsx
import { ZoomIn, ZoomOut } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';

export function ZoomControls() {
  const zoom = useUiStore((s) => s.readerZoom);
  const setZoom = useUiStore((s) => s.setZoom);

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => setZoom(-0.1)}
        aria-label="Zoom out"
        className="h-9 w-9 rounded-full grid place-items-center text-bg/70 hover:bg-white/10 hover:text-bg transition-colors"
      >
        <ZoomOut className="h-4 w-4" strokeWidth={2.2} />
      </button>
      <span className="font-mono text-[11.5px] text-bg/70 px-2 min-w-[42px] text-center tabular-nums">
        {Math.round(zoom * 100)}%
      </span>
      <button
        onClick={() => setZoom(0.1)}
        aria-label="Zoom in"
        className="h-9 w-9 rounded-full grid place-items-center text-bg/70 hover:bg-white/10 hover:text-bg transition-colors"
      >
        <ZoomIn className="h-4 w-4" strokeWidth={2.2} />
      </button>
    </div>
  );
}
```

- [ ] **Step 2: src/components/reader/DirectionToggle.tsx**

```tsx
// src/components/reader/DirectionToggle.tsx
import { BookOpenText } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import type { ReadingDirection } from '@/types/manga';

interface DirectionToggleProps { effective: ReadingDirection }

const NEXT: Record<'auto' | 'rtl' | 'ltr', 'auto' | 'rtl' | 'ltr'> = {
  auto: 'rtl',
  rtl: 'ltr',
  ltr: 'auto',
};

export function DirectionToggle({ effective }: DirectionToggleProps) {
  const override = useUiStore((s) => s.readerDirectionOverride);
  const setOverride = useUiStore((s) => s.setDirectionOverride);
  const current: 'auto' | 'rtl' | 'ltr' = override ?? 'auto';
  const label = current === 'auto' ? `Auto (${effective.toUpperCase()})` : current.toUpperCase();

  const onClick = () => {
    const next = NEXT[current];
    setOverride(next === 'auto' ? null : next);
  };

  return (
    <button
      onClick={onClick}
      title={`Direzione: ${label}`}
      aria-label={`Direzione lettura: ${label}`}
      className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full text-bg/70 hover:bg-white/10 hover:text-bg transition-colors"
    >
      <BookOpenText className="h-4 w-4" strokeWidth={2.2} />
      <span className="font-mono text-[11px]">{label}</span>
    </button>
  );
}
```

- [ ] **Step 3: src/components/reader/FocusToggle.tsx**

```tsx
// src/components/reader/FocusToggle.tsx
import { Focus } from 'lucide-react';
import { useUiStore } from '@/store/uiStore';
import { cn } from '@/lib/cn';

export function FocusToggle() {
  const focus = useUiStore((s) => s.readerFocus);
  const toggle = useUiStore((s) => s.toggleFocus);
  return (
    <button
      onClick={toggle}
      aria-label={focus ? 'Disattiva focus mode' : 'Attiva focus mode'}
      title="Focus mode (F)"
      className={cn(
        'h-9 w-9 rounded-full grid place-items-center transition-colors',
        focus ? 'bg-vermilion text-bg' : 'text-bg/70 hover:bg-white/10 hover:text-bg',
      )}
    >
      <Focus className="h-4 w-4" strokeWidth={2} />
    </button>
  );
}
```

- [ ] **Step 4: src/components/reader/FullscreenToggle.tsx**

```tsx
// src/components/reader/FullscreenToggle.tsx
import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export function FullscreenToggle() {
  const [isFs, setIsFs] = useState(false);

  useEffect(() => {
    const handler = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  const toggle = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const Icon = isFs ? Minimize2 : Maximize2;
  return (
    <button
      onClick={toggle}
      aria-label={isFs ? 'Esci da schermo intero' : 'Schermo intero'}
      className="h-9 w-9 rounded-full grid place-items-center text-bg/70 hover:bg-white/10 hover:text-bg transition-colors"
    >
      <Icon className="h-4 w-4" strokeWidth={2.2} />
    </button>
  );
}
```

- [ ] **Step 5: src/components/reader/ReaderTopBar.tsx**

```tsx
// src/components/reader/ReaderTopBar.tsx
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useUiStore } from '@/store/uiStore';
import { ZoomControls } from './ZoomControls';
import { DirectionToggle } from './DirectionToggle';
import { FocusToggle } from './FocusToggle';
import { FullscreenToggle } from './FullscreenToggle';
import type { ReadingDirection } from '@/types/manga';

interface ReaderTopBarProps {
  title: string;
  chapterLabel: string;
  effectiveDirection: ReadingDirection;
}

export function ReaderTopBar({ title, chapterLabel, effectiveDirection }: ReaderTopBarProps) {
  const navigate = useNavigate();
  const focus = useUiStore((s) => s.readerFocus);

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: focus ? -100 : 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: focus ? 0 : 0.2 }}
      className="relative z-10 flex items-center gap-4 px-6 py-4 sm:px-7"
    >
      <button
        onClick={() => navigate(-1)}
        aria-label="Torna al manga"
        className="h-10 w-10 rounded-full grid place-items-center bg-white/5 text-bg/70 hover:bg-white/10 hover:text-bg transition-colors"
      >
        <ArrowLeft className="h-5 w-5" strokeWidth={2.2} />
      </button>

      <div className="flex-1 min-w-0 hidden sm:block">
        <div className="font-serif font-semibold text-[18px] -tracking-[0.015em] text-bg truncate">{title}</div>
        <div className="text-[12.5px] text-bg/60 truncate">{chapterLabel}</div>
      </div>

      <div className="flex items-center gap-1 p-1 bg-white/[0.06] backdrop-blur-md rounded-full">
        <ZoomControls />
        <div className="w-px h-5 bg-white/10 mx-1" />
        <DirectionToggle effective={effectiveDirection} />
        <FocusToggle />
        <FullscreenToggle />
      </div>
    </motion.header>
  );
}
```

- [ ] **Step 6: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(reader): aggiunge ReaderTopBar (close, info, zoom, direction, focus, fullscreen)"
```

---

### Task 28: ReaderPage component (immagine + page-turn) + PageEdge

**Files:**
- Create: `src/components/reader/ReaderPage.tsx`, `src/components/reader/PageEdge.tsx`

- [ ] **Step 1: src/components/reader/PageEdge.tsx**

```tsx
// src/components/reader/PageEdge.tsx
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

interface PageEdgeProps {
  side: 'left' | 'right';
  label: '次' | '前';
  disabled: boolean;
  onClick: () => void;
}

export function PageEdge({ side, label, disabled, onClick }: PageEdgeProps) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      aria-label={label === '次' ? 'Pagina successiva' : 'Pagina precedente'}
      disabled={disabled}
      className={cn(
        'absolute top-0 bottom-0 z-[4] grid place-items-center group',
        'w-[18%] sm:w-[18%] max-sm:w-[24%]',
        side === 'left'  ? 'left-0  cursor-w-resize' : 'right-0 cursor-e-resize',
        disabled && 'opacity-40 cursor-default',
      )}
    >
      <motion.span
        whileHover={!disabled ? { scale: 1.1, backgroundColor: 'rgb(231 106 63 / 0.4)' } : {}}
        transition={{ duration: 0.3 }}
        className={cn(
          'w-[50px] h-[50px] rounded-full grid place-items-center bg-white/[0.05] border border-white/[0.08] backdrop-blur-md',
          'font-jp font-bold text-[26px] text-transparent',
          !disabled && 'group-hover:text-bg group-hover:border-vermilion',
        )}
      >
        {label}
      </motion.span>
    </button>
  );
}
```

- [ ] **Step 2: src/components/reader/ReaderPage.tsx**

```tsx
// src/components/reader/ReaderPage.tsx — singola pagina con animazione
import { useState } from 'react';
import { motion } from 'framer-motion';
import { pageTurnVariants, reducedMotionFade, ease } from '@/lib/motion';
import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';
import type { ReadingDirection } from '@/types/manga';
import { Skeleton } from '@/components/ui/Skeleton';
import { RefreshCw } from 'lucide-react';

interface ReaderPageProps {
  url: string;
  pageNumber: number;
  direction: ReadingDirection;
  zoom: number;
  onReload: () => void;
}

export function ReaderPage({ url, pageNumber, direction, zoom, onReload }: ReaderPageProps) {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<'loading' | 'loaded' | 'error'>('loading');
  const variants = reduced ? reducedMotionFade : (pageTurnVariants as never);

  return (
    <motion.div
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      style={{ scale: zoom, transformStyle: 'preserve-3d' }}
      transition={{ duration: 0.45, ease }}
      className="absolute inset-0 grid place-items-center px-4"
    >
      {state === 'error' ? (
        <div className="bg-[#FBF4E6] dark:bg-surface-2 rounded-lg p-8 text-center max-w-sm">
          <div className="font-jp text-6xl text-vermilion mb-3">失</div>
          <div className="text-text-primary text-sm mb-4">Pagina non disponibile</div>
          <button
            onClick={() => { setState('loading'); onReload(); }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-vermilion text-bg text-sm font-semibold"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Ricarica
          </button>
        </div>
      ) : (
        <>
          {state === 'loading' && (
            <Skeleton className="w-full max-w-[600px] aspect-[2/3] max-h-[86vh] absolute" rounded="md" />
          )}
          <img
            src={url}
            alt={`Pagina ${pageNumber}`}
            onLoad={() => setState('loaded')}
            onError={() => setState('error')}
            className={`max-h-[86vh] max-w-full w-auto h-auto rounded-md shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7),0_12px_24px_-8px_rgba(0,0,0,0.5)] transition-opacity duration-300 ${state === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
            draggable={false}
          />
        </>
      )}
    </motion.div>
  );
}
```

- [ ] **Step 3: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "$(cat <<'EOF'
feat(reader): aggiunge ReaderPage (img + page-turn variants) e PageEdge

- ReaderPage: motion.div con pageTurnVariants (rispetta direzione) o
  reducedMotionFade se prefers-reduced-motion
- Stato loading (Skeleton) / error (kanji 失 + retry)
- Zoom applicato come scale CSS sul wrapper (preserva l'animazione)
- PageEdge: zone click 18% (24% mobile) con bollino 次/前 hover
EOF
)"
```

---

### Task 29: ReaderProgress + PagesStrip (thumbnail reali)

**Files:**
- Create: `src/components/reader/ReaderProgress.tsx`, `src/components/reader/PagesStrip.tsx`

- [ ] **Step 1: src/components/reader/ReaderProgress.tsx**

```tsx
// src/components/reader/ReaderProgress.tsx
interface ReaderProgressProps {
  currentPage: number;
  totalPages: number;
}

export function ReaderProgress({ currentPage, totalPages }: ReaderProgressProps) {
  const pct = totalPages > 0 ? (currentPage / totalPages) * 100 : 0;
  return (
    <div className="grid grid-cols-[1fr_auto] gap-[18px] items-center">
      <div className="h-1 bg-white/10 rounded-full overflow-hidden">
        <div
          className="h-full bg-[linear-gradient(90deg,rgb(var(--vermilion)),rgb(var(--gold)))] rounded-full transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="font-mono text-xs text-bg/70 flex items-center gap-2.5 tabular-nums">
        <span aria-live="polite">{currentPage} / {totalPages}</span>
        <span className="font-jp text-vermilion">頁</span>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: src/components/reader/PagesStrip.tsx**

```tsx
// src/components/reader/PagesStrip.tsx — thumbnail reali (data-saver)
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/cn';

interface PagesStripProps {
  thumbUrls: string[];
  currentIdx: number;
  onSelect: (idx: number) => void;
}

export function PagesStrip({ thumbUrls, currentIdx, onSelect }: PagesStripProps) {
  const stripRef = useRef<HTMLDivElement>(null);

  // scroll attiva nel viewport
  useEffect(() => {
    const el = stripRef.current?.querySelector<HTMLButtonElement>(`[data-idx="${currentIdx}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [currentIdx]);

  return (
    <div ref={stripRef} className="flex gap-1.5 overflow-x-auto pb-1 snap-x snap-proximity">
      {thumbUrls.map((url, i) => (
        <button
          key={i}
          data-idx={i}
          onClick={() => onSelect(i)}
          aria-label={`Vai a pagina ${i + 1}`}
          className={cn(
            'shrink-0 w-[38px] h-[54px] rounded snap-start relative overflow-hidden transition-transform',
            'hover:-translate-y-0.5',
            i === currentIdx && 'ring-2 ring-vermilion ring-offset-1 ring-offset-black',
          )}
        >
          <img
            src={url}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
          {/* fallback se l'immagine non carica: vede solo il numero */}
          <span className={cn(
            'absolute bottom-0 right-0 px-0.5 text-[8px] font-mono leading-none rounded-tl text-bg',
            i === currentIdx ? 'bg-vermilion' : 'bg-black/60',
          )}>
            {i + 1}
          </span>
          {i < currentIdx && <span className="absolute inset-0 bg-black/40" aria-hidden />}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(reader): aggiunge ReaderProgress + PagesStrip con thumbnail reali (data-saver)"
```

---

### Task 30: ReaderLoadingState + EndOfChapterPanel

**Files:**
- Create: `src/components/reader/ReaderLoadingState.tsx`, `src/components/reader/EndOfChapterPanel.tsx`

- [ ] **Step 1: src/components/reader/ReaderLoadingState.tsx**

```tsx
// src/components/reader/ReaderLoadingState.tsx
import { motion } from 'framer-motion';

export function ReaderLoadingState() {
  return (
    <div className="flex-1 grid place-items-center">
      <div className="text-center">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.4, ease: 'easeInOut', repeat: Infinity }}
          className="font-jp text-[80px] leading-none text-vermilion mb-4"
        >
          読
        </motion.div>
        <div className="font-mono text-sm text-bg/60">Sto recuperando il capitolo…</div>
      </div>
    </div>
  );
}

interface ReaderErrorStateProps {
  message: string;
  onRetry: () => void;
}

export function ReaderErrorState({ message, onRetry }: ReaderErrorStateProps) {
  return (
    <div className="flex-1 grid place-items-center">
      <div className="text-center max-w-md px-6">
        <div className="font-jp text-[100px] leading-none text-vermilion mb-3">失</div>
        <h2 className="font-serif text-2xl text-bg mb-2">Capitolo non disponibile</h2>
        <p className="text-bg/60 text-sm mb-6">{message}</p>
        <button
          onClick={onRetry}
          className="px-5 py-2.5 rounded-full bg-vermilion text-bg font-semibold text-sm hover:bg-vermilion-l transition-colors"
        >
          Riprova
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: src/components/reader/EndOfChapterPanel.tsx**

```tsx
// src/components/reader/EndOfChapterPanel.tsx
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Library } from 'lucide-react';
import { motion } from 'framer-motion';

interface EndOfChapterPanelProps {
  mangaId: string;
  chapterNumber: string;
  nextChapterId: string | null;
}

export function EndOfChapterPanel({ mangaId, chapterNumber, nextChapterId }: EndOfChapterPanelProps) {
  const navigate = useNavigate();
  const onNext = () => {
    if (nextChapterId) navigate(`/reader/${mangaId}/${nextChapterId}?page=1`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="absolute inset-0 grid place-items-center bg-black/80 backdrop-blur-sm"
    >
      <div className="text-center max-w-md px-6">
        <div className="font-jp text-[120px] leading-none text-vermilion mb-4">完</div>
        <h2 className="font-serif text-3xl text-bg mb-2">
          {nextChapterId ? `Hai finito il capitolo ${chapterNumber}` : 'Sei in pari!'}
        </h2>
        <p className="text-bg/60 text-sm mb-7">
          {nextChapterId
            ? 'Vuoi continuare con il prossimo?'
            : 'Non ci sono altri capitoli pubblicati in italiano per questa opera.'}
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          {nextChapterId && (
            <button
              onClick={onNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-vermilion text-bg font-semibold hover:bg-vermilion-l transition-colors"
            >
              Capitolo successivo <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
            </button>
          )}
          <Link
            to={`/manga/${mangaId}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-transparent text-bg border border-white/20 font-semibold hover:bg-white/5 transition-colors"
          >
            <Library className="h-4 w-4" strokeWidth={2} />
            Torna al manga
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
```

- [ ] **Step 3: tsc + commit**

```bash
npx tsc --noEmit
git add -A
git commit -m "feat(reader): aggiunge ReaderLoadingState/ErrorState (読/失) e EndOfChapterPanel (完)"
```

---

### Task 31: ReaderPage (route) — wiring completo (keyboard, swipe, prefetch, progress)

**Files:**
- Modify: `src/pages/ReaderPage.tsx`

- [ ] **Step 1: src/pages/ReaderPage.tsx versione completa**

```tsx
// src/pages/ReaderPage.tsx
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, useAnimationControls, type PanInfo } from 'framer-motion';
import { useManga } from '@/hooks/useManga';
import { useChapters } from '@/hooks/useChapters';
import { useChapterPages } from '@/hooks/useChapterPages';
import { useReadingDirection } from '@/hooks/useReadingDirection';
import { useReadingProgress } from '@/hooks/useReadingProgress';
import { usePrefetchPage } from '@/hooks/usePrefetchPage';
import { useKeyboard } from '@/hooks/useKeyboard';
import { useUiStore } from '@/store/uiStore';
import { useToast } from '@/hooks/useToast';
import { ReaderTopBar } from '@/components/reader/ReaderTopBar';
import { ReaderProgress } from '@/components/reader/ReaderProgress';
import { PagesStrip } from '@/components/reader/PagesStrip';
import { ReaderPage as PageView } from '@/components/reader/ReaderPage';
import { PageEdge } from '@/components/reader/PageEdge';
import { ReaderLoadingState, ReaderErrorState } from '@/components/reader/ReaderLoadingState';
import { EndOfChapterPanel } from '@/components/reader/EndOfChapterPanel';

export default function ReaderPage() {
  const { mangaId, chapterId } = useParams<{ mangaId: string; chapterId: string }>();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { push: pushToast } = useToast();

  const page = Math.max(1, parseInt(params.get('page') ?? '1', 10));
  const idx = page - 1;

  const { data: manga } = useManga(mangaId);
  const { data: chaptersResp } = useChapters(mangaId);
  const { data: pagesData, isLoading: loadingPages, error: pagesError, refetch } = useChapterPages(chapterId);

  const direction = useReadingDirection(manga);
  const zoom = useUiStore((s) => s.readerZoom);
  const focus = useUiStore((s) => s.readerFocus);

  const { progress, save, flush } = useReadingProgress(mangaId);

  const urls = useMemo(() => {
    if (!pagesData) return [];
    return pagesData.files.map((f) => `${pagesData.baseUrl}/data/${pagesData.hash}/${f}`);
  }, [pagesData]);

  const thumbUrls = useMemo(() => {
    if (!pagesData) return [];
    return pagesData.dataSaverFiles.map((f) => `${pagesData.baseUrl}/data-saver/${pagesData.hash}/${f}`);
  }, [pagesData]);

  const totalPages = urls.length;

  // PREFETCH della prossima pagina
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
  usePrefetchPage(urls, idx, isMobile ? 1 : 2);

  // Salva il progresso ogni volta che la pagina cambia
  useEffect(() => {
    if (chapterId && totalPages > 0 && idx >= 0 && idx < totalPages) {
      save(chapterId, page);
    }
  }, [chapterId, page, idx, totalPages, save]);

  useEffect(() => () => flush(), [flush]);

  // Capitoli per next/prev
  const sortedChapters = useMemo(() => {
    if (!chaptersResp) return [];
    return [...chaptersResp.data].sort((a, b) => Number(a.number || 0) - Number(b.number || 0));
  }, [chaptersResp]);
  const currentChapterIndex = sortedChapters.findIndex((c) => c.id === chapterId);
  const nextChapter = currentChapterIndex >= 0 ? sortedChapters[currentChapterIndex + 1] : null;
  const currentChapter = currentChapterIndex >= 0 ? sortedChapters[currentChapterIndex] : null;

  const goToPage = useCallback(
    (target: number) => {
      const next = Math.max(1, Math.min(totalPages, target));
      if (next === page) return;
      setParams({ page: String(next) }, { replace: true });
    },
    [page, totalPages, setParams],
  );

  const [showEnd, setShowEnd] = useState(false);

  const goNext = useCallback(() => {
    if (page < totalPages) {
      goToPage(page + 1);
    } else {
      setShowEnd(true);
    }
  }, [page, totalPages, goToPage]);

  const goPrev = useCallback(() => {
    if (page > 1) goToPage(page - 1);
  }, [page, goToPage]);

  // Mappatura tasti freccia in base alla direzione
  useKeyboard((e) => {
    if (showEnd) {
      if (e.key === 'Escape') setShowEnd(false);
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); navigate(-1); return; }
    if (e.key === ' ') { e.preventDefault(); goNext(); return; }
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); useUiStore.getState().toggleFocus(); return; }
    if (e.key === '+' || e.key === '=') { e.preventDefault(); useUiStore.getState().setZoom(0.1); return; }
    if (e.key === '-') { e.preventDefault(); useUiStore.getState().setZoom(-0.1); return; }
    if (e.key === '0') { e.preventDefault(); useUiStore.getState().resetZoom(); return; }

    if (direction === 'rtl') {
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowRight') { e.preventDefault(); goPrev(); }
    } else {
      if (e.key === 'ArrowRight') { e.preventDefault(); goNext(); }
      if (e.key === 'ArrowLeft')  { e.preventDefault(); goPrev(); }
    }
  });

  // Wheel zoom (Cmd/Ctrl + wheel)
  useEffect(() => {
    const handler = (e: WheelEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return;
      e.preventDefault();
      useUiStore.getState().setZoom(e.deltaY > 0 ? -0.1 : 0.1);
    };
    window.addEventListener('wheel', handler, { passive: false });
    return () => window.removeEventListener('wheel', handler);
  }, []);

  // Notifica toast su rate-limit
  useEffect(() => {
    const e = pagesError as { status?: number; message?: string } | null;
    if (e?.status === 429) {
      pushToast('MangaDex chiede di rallentare un attimo…', '遅');
    }
  }, [pagesError, pushToast]);

  // Swipe (mobile)
  const swipe = useAnimationControls();
  const onSwipeEnd = (_e: unknown, info: PanInfo) => {
    const threshold = window.innerWidth * 0.3;
    if (info.offset.x < -threshold) {
      direction === 'rtl' ? goPrev() : goNext();
    } else if (info.offset.x > threshold) {
      direction === 'rtl' ? goNext() : goPrev();
    }
    swipe.start({ x: 0 });
  };

  if (loadingPages || !pagesData) return <ReaderLoadingState />;
  if (pagesError) {
    return (
      <ReaderErrorState
        message={String((pagesError as Error).message ?? 'Errore sconosciuto')}
        onRetry={() => refetch()}
      />
    );
  }
  if (!totalPages) {
    return <ReaderErrorState message="Capitolo senza pagine" onRetry={() => refetch()} />;
  }

  const chapterLabel = currentChapter
    ? `Cap. ${currentChapter.number}${currentChapter.title ? ` — ${currentChapter.title}` : ''}`
    : 'Capitolo';

  return (
    <>
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_50%_30%,rgb(var(--vermilion)/0.08),transparent_50%),radial-gradient(ellipse_at_50%_90%,rgb(0_0_0/0.6),transparent_60%)]" />

      <ReaderTopBar
        title={manga?.title ?? 'Caricamento…'}
        chapterLabel={chapterLabel}
        effectiveDirection={direction}
      />

      <div className="flex-1 relative overflow-hidden">
        <PageEdge
          side={direction === 'rtl' ? 'right' : 'left'}
          label="前"
          disabled={page <= 1}
          onClick={goPrev}
        />
        <PageEdge
          side={direction === 'rtl' ? 'left' : 'right'}
          label="次"
          disabled={false /* ultima pagina apre EndOfChapter */}
          onClick={goNext}
        />

        <motion.div
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.4}
          onDragEnd={onSwipeEnd}
          animate={swipe}
          className="absolute inset-0"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <PageView
              key={page}
              url={urls[idx]!}
              pageNumber={page}
              direction={direction}
              zoom={zoom}
              onReload={() => refetch()}
            />
          </AnimatePresence>
        </motion.div>

        {showEnd && (
          <EndOfChapterPanel
            mangaId={mangaId!}
            chapterNumber={currentChapter?.number ?? '—'}
            nextChapterId={nextChapter?.id ?? null}
          />
        )}
      </div>

      <motion.footer
        initial={{ y: 100 }}
        animate={{ y: focus ? 100 : 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: focus ? 0 : 0.2 }}
        className="relative z-10 px-6 sm:px-7 pt-4 pb-6 flex flex-col gap-3.5"
      >
        <ReaderProgress currentPage={page} totalPages={totalPages} />
        <PagesStrip
          thumbUrls={thumbUrls}
          currentIdx={idx}
          onSelect={(i) => goToPage(i + 1)}
        />
      </motion.footer>
    </>
  );
}
```

- [ ] **Step 2: Auto-resume al primo caricamento**

Se l'utente aveva già letto questo capitolo, e atterra con `?page=1`, vogliamo che il browser bookmark resti coerente (no auto-redirect a pagina diversa — l'utente ha cliccato "Riprendi" dal detail/hero che già imposta `?page=N`). Quindi nessuna logica aggiuntiva qui.

Tuttavia, **flush del progress all'unmount** è critico: se l'utente naviga via velocemente, un setProgress in-flight verrebbe perso. Già gestito da `useReadingProgress.flush` in cleanup useEffect.

- [ ] **Step 3: Test manuale end-to-end (il momento clou)**

```bash
npm run dev
```

1. Apri `http://localhost:5173/`. Click su una cover trending (preferibilmente One Piece o un manga giapponese popolare con capitoli IT recenti).
2. Sul detail click "Inizia a leggere" o un capitolo dalla lista.
3. URL diventa `/reader/<mid>/<cid>?page=1`. Atteso:
   - splash 読 in caricamento per ~1s
   - poi appare la prima pagina reale del manga
   - top bar con titolo, capitolo, controlli zoom/direzione/focus/fullscreen
   - bottom bar con progress 1/N + 頁 + thumbnail strip con immagini reali
4. Premi `←` (RTL → avanza). La pagina cambia con il page-turn vermilion. URL aggiornato `?page=2`.
5. Refresh la pagina. Atteso: URL preserva `?page=2`, atterri su quella pagina.
6. Premi `F`. Top/bottom bar si nascondono. Premi di nuovo per ripristinarle.
7. Click su `+` zoom. La pagina ingrandisce con scale animation.
8. Click sul direction toggle: cicla `Auto → RTL → LTR → Auto`. Le edge zones si invertono.
9. Premi ESC. Torna al detail (back del browser).
10. Sul detail il pulsante diventa "Continua dal Cap. X".

- [ ] **Step 4: Smoke pulizia (opzionale ma consigliato)**

Apri DevTools → Application → Local Storage. Verifica che `yomi:library` contenga il `progress` con il `lastChapterId` e `lastPage` corretti.

- [ ] **Step 5: tsc + build + commit**

```bash
npx tsc --noEmit
npm run build
git add -A
git commit -m "$(cat <<'EOF'
feat(reader): ReaderPage route completa con immagini reali MangaDex

- Pagine fetched via /at-home/server/:chapterId, URL costruite con
  baseUrl + hash + filename
- AnimatePresence con direzione contestuale (RTL/LTR auto da
  originalLanguage, override manuale)
- Page-turn fluido grazie a usePrefetchPage (ahead=2 desktop, 1 mobile)
- Edge zones, tasti ←/→/space/F/+/-/0/ESC, swipe drag-x mobile
- Progress salvato in libraryStore debounced 800ms, flush on unmount
- EndOfChapterPanel quando si supera l'ultima pagina, salta al cap
  successivo se esiste, altrimenti '完 Sei in pari'
- Toast su 429 rate-limit
EOF
)"
```

---

## Phase J — Cleanup (Task 32)

### Task 32: Rimuovere legacy + verifica finale

**Files:**
- Delete: `legacy/index.html`, `legacy/styles.css`, `legacy/app.js`, `legacy/`

- [ ] **Step 1: Verifica regressione completa**

```bash
npm run dev
```

Checklist veloce (corrisponde alla spec §18):
1. Home → 4 shelf renderizzano (Continue è hidden se libreria vuota)
2. Cover hero hover → ruota a 0°
3. ⌘K → search overlay, ↑↓/Enter funzionano
4. Click cover → detail con dati reali e capitoli IT
5. "Aggiungi alla libreria" → toast + badge sidebar +1
6. /library → grid con i salvati, filtri funzionano
7. Click capitolo → reader carica pagine reali
8. Page-turn fluido con prefetch
9. Direzione cicla auto/rtl/ltr
10. Focus mode funziona
11. ESC torna al detail
12. Refresh sul reader → preserva la pagina
13. Theme toggle: cicla system/light/dark, persistito
14. Responsive: stringi a <1024px, sidebar sparisce, BottomNav appare; <640px reader edge zones più larghe

Se tutto funziona, prosegui. Altrimenti torna ai task corrispondenti.

- [ ] **Step 2: ESLint + tsc + build finale**

```bash
npm run lint
npx tsc --noEmit
npm run build
```

Atteso: tutti puliti, no warning React/TS.

- [ ] **Step 3: Tests finali**

```bash
npm test
```

Atteso: tutti i test verdi (~30+ tra debounce, cn, cover, mappers, libraryStore, uiStore).

- [ ] **Step 4: Lighthouse a11y check (opzionale ma consigliato)**

Apri Chrome DevTools → Lighthouse → "Accessibility" check sulla home, detail e reader. Target: ≥ 95.

- [ ] **Step 5: Rimuovere legacy**

```bash
git rm -r legacy/
ls -la
```
Atteso: niente più `legacy/` in root.

- [ ] **Step 6: Commit finale**

```bash
git add -A
git commit -m "$(cat <<'EOF'
chore: rimuove cartella legacy/, migrazione completa

L'app Yomi è ora interamente React + Vite + TS + Tailwind + Framer Motion +
TanStack Query + Zustand + React Router + lucide-react.

Acceptance criteria della spec verificati:
- Catalogo italiano live da api.mangadex.org
- Reader funzionante con pagine reali, page-turn fluido, prefetch
- Libreria + progressi persistiti su localStorage
- Dark mode lacquerware via CSS variables, toggle persistito
- Responsive a tutti i breakpoint (sm/md/lg/xl)
- Niente CSS custom oltre a src/index.css con direttive Tailwind +
  CSS variables del tema

Closes spec 2026-05-07-yomi-react-migration-design.md
EOF
)"
```

- [ ] **Step 7: Verifica branch state**

```bash
git log --oneline | head -20
```
Atteso: ~32 commit ordinati.

---

## Riepilogo task

| # | Fase | Titolo |
|---|---|---|
| 1 | A | Spostare legacy & inizializzare Vite + React + TS |
| 2 | A | Configurare Tailwind con palette Yomi e dark mode |
| 3 | A | Splash inline + theme bootstrap |
| 4 | A | ESLint config |
| 5 | B | Domain types + lib helpers (cn, debounce, motion) + test |
| 6 | B | MangaDex types + client + cover URL builder + test |
| 7 | B | Mappers MangaDex con test |
| 8 | B | Services manga/chapter/tags |
| 9 | B | Test edge case mappers |
| 10 | C | Zustand stores (UI + library) con test |
| 11 | C | TanStack Query setup + server-state hooks |
| 12 | C | Local-state hooks (theme, library, progress, direction, keyboard, prefetch, reduced-motion, toast) |
| 13 | D | Button + IconButton |
| 14 | D | Pill + Badge + Skeleton + DropCap + AnimatedNumber |
| 15 | D | CoverImage |
| 16 | D | Toast |
| 17 | E | Sidebar + componenti |
| 18 | E | BottomNav + AppShell + ReaderLayout |
| 19 | E | Router + placeholder pages |
| 20 | F | Hero + HeroCovers + HeroMeta |
| 21 | F | Shelf + cards (continue/trending/new/genre) |
| 22 | F | HomePage assembling |
| 23 | G | DetailHero + Synopsis + Info + Tags |
| 24 | G | ChapterList + MangaDetailPage |
| 25 | H | Search overlay con ⌘K |
| 26 | H | Library page completa |
| 27 | I | Reader top bar + tools |
| 28 | I | ReaderPage component + PageEdge |
| 29 | I | ReaderProgress + PagesStrip thumbnail |
| 30 | I | Loading/Error state + EndOfChapterPanel |
| 31 | I | ReaderPage route — wiring keyboard/swipe/prefetch/progress |
| 32 | J | Rimuovere legacy + verifica finale |

## Self-review checklist (eseguito a fine plan)

1. ✅ Spec coverage: ogni sezione della spec ha un task corrispondente
2. ✅ Placeholder scan: nessun TBD/TODO
3. ✅ Type consistency: nomi e firme allineati fra task
4. ✅ Acceptance criteria coverage (spec §18): mappato sui task finali

---

## Execution handoff

Salvato. Vedi messaggio di handoff dopo il commit del piano.
