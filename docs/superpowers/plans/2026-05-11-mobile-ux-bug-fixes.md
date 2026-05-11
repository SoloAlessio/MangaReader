# Mobile UX/UI Bug Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix 12 mobile UX/UI bugs found during Netlify deploy audit so the manga reader is usable and pleasant on phone viewports (<640px) while keeping desktop layouts intact.

**Architecture:** Component-level Tailwind/CSS changes. One new Tailwind plugin for safe-area utilities. One React Query option change for skeleton placeholder. No new dependencies, no API changes, no architectural restructuring. All work on branch `test`.

**Tech Stack:** React 18, Vite 5, Tailwind 3, TypeScript, framer-motion, React Query 5, react-router-dom 6.

**Spec:** `docs/superpowers/specs/2026-05-11-mobile-ux-bug-fixes-design.md`

**Branch:** `test` (already active and pushed to origin)

**Testing:** Manual mobile testing only. Use Chrome DevTools responsive mode at 375px (iPhone SE) and 390px (iPhone 12 Pro) viewports. No automated unit tests added — these are UI responsive fixes with low logic complexity. Each task lists what to verify visually.

**Commit style:** Match repo style. Lowercase `feat:` / `fix:` / `refactor:` / `chore:` prefix, short imperative subject. Co-author trailer for Claude.

---

## Task 1: Tailwind Safe-Area Plugin + Viewport Meta

**Goal:** Set up foundation utilities for iOS notch/home-indicator support. Without this, BottomNav and Hero will overlap the iOS hardware UI.

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `index.html:5`

- [ ] **Step 1: Read current tailwind config to confirm starting point**

Run: `cat tailwind.config.ts | head -10`

Expected: file exports a Config object with `content`, `darkMode: 'class'`, and `plugins: []`.

- [ ] **Step 2: Add safe-area plugin to tailwind.config.ts**

Replace the existing import line and the `plugins: []` line.

At top of file, change:

```ts
import type { Config } from 'tailwindcss';
```

to:

```ts
import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
```

Then replace `plugins: [],` (near the end of the file) with:

```ts
plugins: [
  plugin(({ addUtilities }) => {
    addUtilities({
      '.pb-safe': { paddingBottom: 'env(safe-area-inset-bottom)' },
      '.pt-safe': { paddingTop: 'env(safe-area-inset-top)' },
      '.pl-safe': { paddingLeft: 'env(safe-area-inset-left)' },
      '.pr-safe': { paddingRight: 'env(safe-area-inset-right)' },
    });
  }),
],
```

- [ ] **Step 3: Update viewport meta in index.html**

In `index.html` line 5, replace:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
```

with:

```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
```

- [ ] **Step 4: Run the build to verify Tailwind compiles**

Run: `npm run build`

Expected: build succeeds with no Tailwind errors. The new `pb-safe` utilities won't appear in CSS output yet because nothing references them — that's fine, they'll be tree-shaken in.

- [ ] **Step 5: Commit**

```bash
git add tailwind.config.ts index.html
git commit -m "$(cat <<'EOF'
feat: add safe-area tailwind utilities and viewport-fit meta

Sets up foundation for iOS notch/home-indicator support. The new
.pb-safe / .pt-safe / .pl-safe / .pr-safe utilities apply
env(safe-area-inset-*). Viewport meta now declares viewport-fit=cover
so the safe-area env vars actually resolve to non-zero on iOS.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 2: CoverImage `priority` Prop

**Goal:** Allow Hero covers to opt out of lazy loading for faster LCP. Without this, Hero cover (the dominant above-the-fold image) defers loading and delays first paint on mobile.

**Files:**
- Modify: `src/components/ui/CoverImage.tsx`

- [ ] **Step 1: Add `priority` to props interface**

In `src/components/ui/CoverImage.tsx`, find the `CoverImageProps` interface (around line 10) and add `priority?: boolean` to it:

```ts
interface CoverImageProps extends Omit<HTMLMotionProps<'img'>, 'src'> {
  manga: Pick<Manga, 'id' | 'thumbnailUrl' | 'title' | 'jp' | 'genres'>;
  size: CoverSize;
  rounded?: string;
  priority?: boolean;
}
```

- [ ] **Step 2: Destructure `priority` in component signature**

Change the function signature (around line 29) from:

```ts
export function CoverImage({ manga, rounded = 'rounded-md', className, ...rest }: CoverImageProps) {
```

to:

```ts
export function CoverImage({ manga, rounded = 'rounded-md', className, priority = false, ...rest }: CoverImageProps) {
```

- [ ] **Step 3: Apply loading/fetchpriority based on `priority`**

In the same file, find the `<motion.img>` element (around line 57) and replace:

```tsx
<motion.img
  src={url}
  alt={manga.title}
  loading="lazy"
  decoding="async"
```

with:

```tsx
<motion.img
  src={url}
  alt={manga.title}
  loading={priority ? 'eager' : 'lazy'}
  fetchPriority={priority ? 'high' : 'auto'}
  decoding="async"
```

Note: React 18 supports `fetchPriority` (camelCase) as a valid attribute on `img`. TypeScript may not have it in `HTMLMotionProps<'img'>` types — if it complains, cast: `fetchPriority={(priority ? 'high' : 'auto') as 'high' | 'auto'}`. If that still fails, fall back to using `{...(priority ? { fetchpriority: 'high' } : {})}` spread (lowercase HTML attribute name).

- [ ] **Step 4: Type-check**

Run: `npx tsc --noEmit`

Expected: no type errors. If `fetchPriority` causes errors, use the cast or spread fallback from Step 3.

- [ ] **Step 5: Commit**

```bash
git add src/components/ui/CoverImage.tsx
git commit -m "$(cat <<'EOF'
feat(cover-image): add priority prop for eager LCP loading

Adds an optional priority flag to opt out of loading="lazy" and apply
fetchpriority="high". Used by Hero cover to improve first paint on
mobile. Default behavior unchanged.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 3: HomePage Responsive Padding (CRITICAL)

**Goal:** Fix `px-9` (36px) crushing content on phone viewports. Should be `px-4` on smallest screens, scaling up.

**Files:**
- Modify: `src/pages/HomePage.tsx:61`

- [ ] **Step 1: Identify current broken behavior**

In DevTools, open the deployed Netlify site at 375px viewport. Observe Hero copy, Shelves, and footer have only ~16px breathing room from the screen edge with content visibly crushed against right boundary at 375px after px-9 (36px each side leaves 303px usable).

- [ ] **Step 2: Apply responsive padding**

In `src/pages/HomePage.tsx`, line 61, replace:

```tsx
<div className="px-9 py-9 max-w-[1280px] mx-auto">
```

with:

```tsx
<div className="px-4 sm:px-6 md:px-9 py-6 sm:py-7 md:py-9 max-w-[1280px] mx-auto">
```

Note: also scaling `py-9` responsively avoids excessive vertical whitespace on small screens.

- [ ] **Step 3: Verify in DevTools at 375px**

Run: `npm run dev` (if not running) and open `http://localhost:5173` in Chrome.

Toggle device toolbar (Cmd+Shift+M), set viewport to iPhone SE (375px). Reload Home.

Expected: content has ~16px breathing room on each side, no horizontal scroll, no clipped text.

- [ ] **Step 4: Verify desktop unchanged at >=768px**

Resize devtools to 1280px width.

Expected: `px-9 py-9` still applied, layout identical to before fix.

- [ ] **Step 5: Commit**

```bash
git add src/pages/HomePage.tsx
git commit -m "$(cat <<'EOF'
fix(home): use responsive padding so mobile content is not crushed

Was px-9 / py-9 on all viewports which left content visibly crushed
at 375px. Now scales px-4 / sm:px-6 / md:px-9 (and py similarly).
Desktop layout unchanged at md+ breakpoint.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 4: BottomNav Touch Targets + Safe Area

**Goal:** Increase touch targets to ~64px height with always-visible labels and respect iOS home-indicator safe area.

**Files:**
- Modify: `src/components/layout/BottomNav.tsx`

- [ ] **Step 1: Rewrite BottomNav with larger targets and safe-area padding**

Replace the entire content of `src/components/layout/BottomNav.tsx` with:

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
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-1/95 backdrop-blur border-t border-text-primary/10 px-2 pt-2 pb-safe grid grid-cols-4 gap-1">
      {items.map(({ to, label, icon: Icon, onClick }, i) =>
        onClick || !to ? (
          <button
            key={i}
            onClick={onClick}
            className="flex flex-col items-center justify-center gap-1 min-h-[56px] py-2 text-text-secondary hover:text-text-primary"
          >
            <Icon className="h-6 w-6" strokeWidth={2} />
            <span className="text-[11px] font-medium leading-none">{label}</span>
          </button>
        ) : (
          <NavLink
            key={i}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              cn(
                'flex flex-col items-center justify-center gap-1 min-h-[56px] py-2 transition-colors',
                isActive ? 'text-vermilion' : 'text-text-secondary hover:text-text-primary',
              )
            }
          >
            <Icon className="h-6 w-6" strokeWidth={2} />
            <span className="text-[11px] font-medium leading-none">{label}</span>
          </NavLink>
        ),
      )}
    </nav>
  );
}
```

Changes vs original:
- Container: `px-3 py-2` → `px-2 pt-2 pb-safe` (safe-area padding for iOS home indicator)
- Container gap: `gap-2` → `gap-1` (tighter to give each item more width)
- Buttons: added `justify-center min-h-[56px] py-2` (was `py-1`)
- Icons: `h-5 w-5` → `h-6 w-6`
- Labels: `text-[10px]` → `text-[11px]` with `leading-none`

- [ ] **Step 2: Verify visually at 375px in DevTools**

Reload Home. Inspect BottomNav.

Expected:
- Each tab clearly ≥56px tall (verify via DevTools box model on the `<button>` / `<a>` element)
- Labels readable at 11px
- Icons noticeably larger than before

- [ ] **Step 3: Verify safe-area utility applied**

In DevTools, select the `<nav>` element. Look at "Computed" → `padding-bottom`. On a desktop browser this resolves to `0px` (browser has no safe-area inset), but the rule `padding-bottom: env(safe-area-inset-bottom)` should be in the Styles panel.

Expected: `pb-safe` class produces `padding-bottom: env(safe-area-inset-bottom)` rule. On actual iOS device this resolves to ~34px on iPhone X+.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/BottomNav.tsx
git commit -m "$(cat <<'EOF'
fix(bottom-nav): larger touch targets and iOS safe-area padding

Touch targets are now min 56px tall (was ~32px, below the 44px
accessibility minimum). Labels are always visible at 11px. Container
uses pb-safe so the iOS home indicator does not overlap nav content.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 5: AppShell Bottom Padding for Larger Nav + Safe Area

**Goal:** Update `pb-20` on main content so it accounts for the new 56-64px BottomNav + safe-area inset, preventing content from sitting under the nav.

**Files:**
- Modify: `src/components/layout/AppShell.tsx:32`

- [ ] **Step 1: Update main padding-bottom**

In `src/components/layout/AppShell.tsx` line 32, replace:

```tsx
<main className="overflow-x-hidden pb-20 lg:pb-0 bg-[linear-gradient(180deg,rgb(var(--surface-1))_0%,rgb(var(--surface-2))_100%)]">
```

with:

```tsx
<main className="overflow-x-hidden pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0 bg-[linear-gradient(180deg,rgb(var(--surface-1))_0%,rgb(var(--surface-2))_100%)]">
```

Reasoning: 4rem (64px) covers the 56px nav body plus the 8px top padding. `env(safe-area-inset-bottom)` adds the iOS home-indicator clearance.

- [ ] **Step 2: Verify content is not under nav at 375px**

Reload Home. Scroll to bottom of HomePage. The footer ("Yomi — un browser per leggere...") should be fully visible above BottomNav, with no overlap.

Expected: BottomNav floats above content, footer visible.

- [ ] **Step 3: Verify desktop has no extra bottom padding (lg breakpoint)**

Resize to 1280px width. Bottom of main content should reach normal page bottom (no leftover whitespace).

Expected: `lg:pb-0` kicks in, no excess space.

- [ ] **Step 4: Commit**

```bash
git add src/components/layout/AppShell.tsx
git commit -m "$(cat <<'EOF'
fix(app-shell): account for larger BottomNav and iOS safe area

Bottom padding now uses calc(4rem + env(safe-area-inset-bottom)) so
the bigger BottomNav and the iOS home indicator do not overlap page
content. Desktop unchanged via lg:pb-0.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 6: PageEdge Invisible Mobile Tap Zones (CRITICAL)

**Goal:** Hide the visible prev/next circle buttons on mobile while preserving tap functionality. Desktop keeps the visible button UI.

**Files:**
- Modify: `src/components/reader/PageEdge.tsx`

- [ ] **Step 1: Make the inner span hidden on mobile**

In `src/components/reader/PageEdge.tsx`, find the `<motion.span>` (line 25) and update its className to hide on mobile.

Replace:

```tsx
<motion.span
  whileHover={!disabled ? { scale: 1.12, backgroundColor: 'rgb(231 106 63 / 0.55)' } : {}}
  transition={{ duration: 0.25 }}
  className={cn(
    'w-[56px] h-[56px] rounded-full grid place-items-center backdrop-blur-md transition-colors',
    'bg-white/20 border border-white/40 shadow-[0_4px_14px_rgba(0,0,0,0.5)]',
    // text-white per essere theme-independent (il reader è sempre su sfondo nero)
    'font-jp font-bold text-[28px] text-white/85',
    !disabled && 'group-hover:text-white group-hover:border-vermilion',
  )}
>
  {label}
</motion.span>
```

with:

```tsx
<motion.span
  whileHover={!disabled ? { scale: 1.12, backgroundColor: 'rgb(231 106 63 / 0.55)' } : {}}
  transition={{ duration: 0.25 }}
  className={cn(
    'hidden md:grid w-[56px] h-[56px] rounded-full place-items-center backdrop-blur-md transition-colors',
    'bg-white/20 border border-white/40 shadow-[0_4px_14px_rgba(0,0,0,0.5)]',
    // text-white per essere theme-independent (il reader è sempre su sfondo nero)
    'font-jp font-bold text-[28px] text-white/85',
    !disabled && 'group-hover:text-white group-hover:border-vermilion',
  )}
>
  {label}
</motion.span>
```

Key change: `'grid place-items-center'` → `'hidden md:grid place-items-center'`. The button container remains tappable; only the visible circle disappears on mobile.

- [ ] **Step 2: Reduce tap-zone width slightly on mobile**

Still in `PageEdge.tsx`, find the button className (line 18):

```tsx
className={cn(
  'absolute top-0 bottom-0 z-[4] grid place-items-center group',
  'w-[18%] sm:w-[18%] max-sm:w-[24%]',
  side === 'left'  ? 'left-0  cursor-w-resize' : 'right-0 cursor-e-resize',
  disabled && 'opacity-40 cursor-default',
)}
```

Replace with:

```tsx
className={cn(
  'absolute top-0 bottom-0 z-[4] grid place-items-center group',
  'w-[18%] max-md:w-[15%]',
  side === 'left'  ? 'left-0  cursor-w-resize' : 'right-0 cursor-e-resize',
  disabled && 'opacity-40 cursor-default',
)}
```

Mobile gets 15% width (just enough to be easy to tap, but leaving ~70% center for swipe gestures and content visibility).

- [ ] **Step 3: Verify mobile: invisible tap zones still functional**

Run: `npm run dev`. Open the reader at a manga's chapter on mobile viewport (375px).

Expected:
- No visible circle buttons on the manga page
- Tapping the left ~15% advances backward (or, depending on reading direction, you get the prev page)
- Tapping the right ~15% advances forward
- Content (manga page) visible across center ~70%

- [ ] **Step 4: Verify desktop: visible buttons intact at >=md (768px)**

Resize to 1024px width.

Expected: original circle buttons visible at the edges, hover animation still works.

- [ ] **Step 5: Commit**

```bash
git add src/components/reader/PageEdge.tsx
git commit -m "$(cat <<'EOF'
fix(reader): hide PageEdge circle buttons on mobile, keep tap zones

The 18-24% wide buttons with visible circles covered manga page
content on mobile, blocking reading. Now the visible circle uses
hidden md:grid so it only renders on tablet/desktop, while the
tappable container remains active (width reduced to 15% on mobile).
Desktop UX unchanged.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 7: Trending Skeleton Placeholder Data

**Goal:** Make `useTrending` return skeleton placeholder data immediately on first render so HomePage shows ranked skeleton cards instantly instead of a blank flash.

**Files:**
- Modify: `src/hooks/useTrending.ts`
- Modify: `src/pages/HomePage.tsx` (consume `placeholderData` flag)

- [ ] **Step 1: Inspect Manga type to build a valid skeleton**

Run: `cat src/types/manga.ts`

Expected: see the `Manga` type definition. Note which fields are required so the skeleton items satisfy the type.

- [ ] **Step 2: Add placeholderData to useTrending**

Replace the entire content of `src/hooks/useTrending.ts` with:

```ts
// src/hooks/useTrending.ts
import { useQuery } from '@tanstack/react-query';
import { listTrending } from '@/services/suwayomi';
import type { Manga } from '@/types/manga';

const SKELETON_TRENDING: Manga[] = Array.from({ length: 5 }, (_, i) => ({
  id: -(i + 1),
  title: '',
  thumbnailUrl: null,
  jp: [],
  genres: [],
  description: '',
  author: '',
  artist: '',
  status: 'UNKNOWN' as Manga['status'],
})) as Manga[];

export function useTrending(limit = 5) {
  return useQuery({
    queryKey: ['trending', limit],
    queryFn: () => listTrending(limit),
    staleTime: 60 * 60 * 1000,
    gcTime: 24 * 60 * 60 * 1000,
    placeholderData: SKELETON_TRENDING.slice(0, limit),
  });
}
```

If your `Manga` type has different required fields than the placeholder above (per Step 1), adjust the skeleton object literal to match. Negative `id` is the sentinel that lets the card identify a skeleton item.

If the type cast errors out because some required field is missing, the most flexible fix is to widen the inline cast: `as unknown as Manga[]`. Use that as a last resort — preferably fill all required fields with neutral empty/zero values.

- [ ] **Step 3: Type-check the hook**

Run: `npx tsc --noEmit`

Expected: no type errors related to `useTrending.ts` or its consumers. If errors appear, adjust skeleton fields to match `Manga` type.

- [ ] **Step 4: Test that placeholderData renders immediately**

Run: `npm run dev`. In DevTools, throttle network to "Slow 3G" (Network tab → throttling dropdown). Reload Home (Cmd+Shift+R).

Expected:
- Trending shelf cards appear instantly (with negative-id sentinel data, so they render as TrendingCard with empty title and the fallback cover)
- After ~3-5 seconds, real data swaps in seamlessly

Note: until Task 8 lands, the cards may render with the fallback cover and an empty title. That is the expected intermediate state — Task 8 hides those cards while data is loading.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useTrending.ts
git commit -m "$(cat <<'EOF'
feat(use-trending): return skeleton placeholder data on first render

Adds placeholderData with 5 sentinel-id skeleton items so the trending
shelf renders cards instantly on the first paint instead of flashing
empty. Real data swaps in seamlessly when the fetch resolves.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 8: HomePage Trending Skeleton Rendering

**Goal:** Update HomePage so the trending shelf renders proper skeleton cards (not broken empty cards) while `useTrending` returns placeholder data. Detect skeleton items by negative ID.

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: Identify the trending skeleton branch**

Open `src/pages/HomePage.tsx` and find the trending Shelf (around line 88-100). Note the current logic:

```tsx
{trending.isLoading
  ? Array.from({ length: 5 }).map((_, i) => (
      <div key={i}>
        <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
        <Skeleton className="h-4 w-2/3 mb-1.5" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    ))
  : (trending.data ?? []).map((m, i) => <TrendingCard key={m.id} manga={m} rank={i} />)}
```

With placeholderData, `trending.isLoading` will be `false` on first paint (because data exists, even if it is the placeholder). We need to detect placeholder by checking `id < 0`.

- [ ] **Step 2: Replace the trending shelf rendering**

In `src/pages/HomePage.tsx`, replace the block above with:

```tsx
{(trending.data ?? []).map((m, i) =>
  m.id < 0 ? (
    <div key={m.id}>
      <Skeleton className="w-full aspect-[2/3] rounded-md mb-3" />
      <Skeleton className="h-4 w-2/3 mb-1.5" />
      <Skeleton className="h-3 w-1/3" />
    </div>
  ) : (
    <TrendingCard key={m.id} manga={m} rank={i} />
  )
)}
```

Reasoning: negative-id items are skeletons (matches Task 7 sentinel convention). Real data has positive IDs.

- [ ] **Step 3: Verify skeletons render instantly on slow network**

Run: `npm run dev`. Network throttling to "Slow 3G". Cmd+Shift+R the Home page.

Expected:
- Trending shelf shows 5 skeleton cards (shimmer animation visible)
- After data arrives, swaps to real TrendingCards with rank badges

- [ ] **Step 4: Verify no flash of empty content**

Reload several times.

Expected: no white/empty state in trending shelf at any point. Always either skeleton or real data.

- [ ] **Step 5: Commit**

```bash
git add src/pages/HomePage.tsx
git commit -m "$(cat <<'EOF'
fix(home): render skeleton cards for placeholder trending data

useTrending now seeds placeholderData with negative-id sentinels.
HomePage detects them (m.id < 0) and renders Skeleton placeholders
instead of empty TrendingCards. No flash of empty content on first
paint.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 9: HomePage Shelf Grid Breakpoints

**Goal:** Trending shelf should be 1 column on phone (<640px), 2 on small (sm), 3 on medium (md), 4 on large (lg). Currently starts at 2 columns on mobile, which is too cramped at 375px.

**Files:**
- Modify: `src/pages/HomePage.tsx`

- [ ] **Step 1: Update trending ShelfGrid cols**

In `src/pages/HomePage.tsx`, line 89, find:

```tsx
<ShelfGrid cols="grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
```

Replace with:

```tsx
<ShelfGrid cols="grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
```

- [ ] **Step 2: Verify 1 col at 375px**

Run dev server, viewport 375px, reload Home.

Expected: trending shelf shows 1 card per row, each card is wide enough to be readable.

- [ ] **Step 3: Verify 2 col at 640px (sm)**

Resize DevTools to 640px viewport.

Expected: 2 cards per row.

- [ ] **Step 4: Verify desktop unchanged at 1280px+**

Resize to 1280px (xl).

Expected: 5 cards per row, same as before (xl breakpoint unchanged).

- [ ] **Step 5: Commit**

```bash
git add src/pages/HomePage.tsx
git commit -m "$(cat <<'EOF'
fix(home): trending grid starts at 1 column on phone viewports

Was grid-cols-2 starting at 0px which made cards uncomfortably narrow
at 375px. Now scales 1 / 2 / 3 / 4 / 5 across sm / md / lg / xl
breakpoints. Desktop layout unchanged at xl.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 10: Hero Mobile Stacked Layout

**Goal:** Below `md` breakpoint (<768px), Hero stacks vertically: cover above, meta below. Currently the `lg:grid-cols-[1.1fr_1fr]` collapses to a single column but the cover area still has a fixed 460px height, wasting space and not respecting the user's chosen stacked-with-max-280px layout.

**Files:**
- Modify: `src/components/home/Hero.tsx:48`
- Modify: `src/components/home/HeroCovers.tsx`

- [ ] **Step 1: Update Hero grid to flex-col on mobile**

In `src/components/home/Hero.tsx`, line 48, replace:

```tsx
<div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
```

with:

```tsx
<div className="flex flex-col lg:grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-stretch lg:items-center">
```

Reasoning: mobile uses flex-col with smaller gap-8 (32px vs 48px); lg+ uses original grid.

- [ ] **Step 2: Move HeroCovers above text on mobile (order)**

Per design spec ("cover sopra, meta sotto"), HeroCovers should render first on mobile. Currently it renders second in JSX. Either reorder JSX or use order utilities.

In `src/components/home/Hero.tsx`, find this structure (around lines 49-91):

```tsx
<div className="grid lg:grid-cols-[1.1fr_1fr] gap-12 items-center">
  <div>
    {/* h1, p, buttons, HeroMeta */}
  </div>
  <HeroCovers />
</div>
```

Reorder children so HeroCovers comes first, but on lg+ it should still appear on the right (i.e., second column visually). Use `order` utilities. Wrap HeroCovers and apply order classes:

Replace the full block (lines 48-91) with:

```tsx
<div className="flex flex-col lg:grid lg:grid-cols-[1.1fr_1fr] gap-8 lg:gap-12 items-stretch lg:items-center">
  <div className="order-2 lg:order-none">
    <motion.h1
      initial="hidden" animate="visible" variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12 } } }}
      className="font-serif font-semibold text-[clamp(36px,6vw,84px)] leading-[0.94] -tracking-[0.035em] mb-5 text-text-primary"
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
      className="text-[15px] sm:text-[17px] leading-[1.55] text-text-secondary max-w-[480px] mb-6 sm:mb-8"
    >
      Catalogo italiano completo da MangaWorld. Tutti i capitoli, dal primo all&apos;ultimo. Solo le pagine che vuoi leggere.
    </motion.p>

    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-wrap gap-3 mb-7 sm:mb-9"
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

  <div className="order-1 lg:order-none">
    <HeroCovers />
  </div>
</div>
```

Changes vs current:
- Replaced grid-only wrapper with `flex flex-col lg:grid ...`
- Wrapped text content in `<div className="order-2 lg:order-none">` (was just `<div>`)
- Wrapped HeroCovers in `<div className="order-1 lg:order-none">`
- Scaled h1 clamp from `48px` min to `36px` min for mobile readability
- Reduced p font + spacing on mobile (`text-[15px] sm:text-[17px]`, `mb-6 sm:mb-8`)
- Reduced button group margin on mobile (`mb-7 sm:mb-9`)

- [ ] **Step 3: Constrain HeroCovers height on mobile**

In `src/components/home/HeroCovers.tsx`, line 29, replace:

```tsx
<div className="relative h-[460px] [perspective:1200px]">
```

with:

```tsx
<div className="relative h-[280px] md:h-[360px] lg:h-[460px] [perspective:1200px]">
```

Then update the POSITIONS array so the covers scale down on smaller viewports. This is more invasive; the simplest approach is to make POSITIONS responsive via inline conditional. But since the positions are absolute pixel offsets, the safer compromise is to scale the whole container down via transform on mobile.

In `HeroCovers.tsx`, line 29, replace the wrapper div with:

```tsx
<div className="relative h-[280px] md:h-[360px] lg:h-[460px] [perspective:1200px] overflow-hidden">
  <div className="absolute inset-0 origin-top-left scale-[0.55] md:scale-[0.72] lg:scale-100 -translate-x-2 md:-translate-x-1 lg:translate-x-0">
```

Then at the bottom of HeroCovers.tsx (after the last child but before the closing `</div>`), add an extra `</div>` closing tag. The full replacement of the outer wrapper:

Replace this block (lines 28-58):

```tsx
return (
  <div className="relative h-[460px] [perspective:1200px]">
    {list.map((m, i) => {
      ...
    })}

    <div className="absolute -top-8 right-5 w-[180px] h-[180px] border border-dashed border-text-primary/20 rounded-full animate-spin-slow pointer-events-none" />
    <div className="absolute bottom-8 left-14 w-20 h-px bg-vermilion -rotate-3 opacity-70" />
    <div className="absolute bottom-0 -right-2.5 font-jp font-black text-[110px] leading-none -tracking-[0.05em] text-surface-2 pointer-events-none select-none">
      物語
    </div>
  </div>
);
```

with:

```tsx
return (
  <div className="relative h-[280px] md:h-[360px] lg:h-[460px] [perspective:1200px] overflow-hidden">
    <div className="absolute inset-0 origin-top-left scale-[0.55] md:scale-[0.72] lg:scale-100 w-[600px]">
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
              <CoverImage manga={m} size="lg" rounded="rounded-lg" className="absolute inset-0" priority={i === 0} />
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
  </div>
);
```

Note: the `priority={i === 0}` on CoverImage marks the first cover (most prominent z-30 center cover) as eager-loaded for LCP. This consumes the prop added in Task 2.

- [ ] **Step 4: Verify mobile (375px)**

Reload Home.

Expected:
- Hero covers appear ABOVE the text content
- Covers area is ~280px tall, scaled down so the 3 covers fit comfortably
- Text content (headline, paragraph, buttons) appears below the covers
- No horizontal overflow

- [ ] **Step 5: Verify desktop unchanged at 1280px**

Resize to 1280px.

Expected: covers on right, text on left, same as before. No visible scaling artifacts.

- [ ] **Step 6: Commit**

```bash
git add src/components/home/Hero.tsx src/components/home/HeroCovers.tsx
git commit -m "$(cat <<'EOF'
fix(hero): stack covers above text on mobile and constrain height

Below lg, Hero now stacks vertically with covers above text per spec.
HeroCovers shrinks to 280px tall on mobile via origin-top-left scaling
so the absolutely-positioned covers still fit. First cover gets
priority=true for eager LCP loading. Desktop grid layout unchanged.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 11: ReaderTopBar Compact Mobile Title

**Goal:** Show truncated chapter/title on mobile (currently `hidden sm:block` removes it entirely <640px, leaving only the back button as orientation).

**Files:**
- Modify: `src/components/reader/ReaderTopBar.tsx:37-40`

- [ ] **Step 1: Replace hidden block with always-visible truncated block**

In `src/components/reader/ReaderTopBar.tsx`, lines 37-40, replace:

```tsx
<div className="flex-1 min-w-0 hidden sm:block">
  <div className="font-serif font-semibold text-[18px] -tracking-[0.015em] text-white truncate">{title}</div>
  <div className="text-[12.5px] text-white/60 truncate">{chapterLabel}</div>
</div>
```

with:

```tsx
<div className="flex-1 min-w-0">
  <div className="font-serif font-semibold text-[15px] sm:text-[18px] -tracking-[0.015em] text-white truncate">{title}</div>
  <div className="text-[11px] sm:text-[12.5px] text-white/60 truncate">{chapterLabel}</div>
</div>
```

Changes:
- Removed `hidden sm:block` (always visible now)
- Title font scales: 15px mobile → 18px sm+
- Chapter label scales: 11px mobile → 12.5px sm+

- [ ] **Step 2: Verify at 375px**

Open a chapter in the reader on a mobile viewport.

Expected:
- Title shown (truncated with ellipsis if long)
- Chapter label below shown (truncated)
- ZoomControls / DirectionToggle / FocusToggle / FullscreenToggle pill still on the right

- [ ] **Step 3: Verify desktop unchanged at 1024px**

Resize to 1024px.

Expected: 18px title, 12.5px chapter label, layout same as before.

- [ ] **Step 4: Commit**

```bash
git add src/components/reader/ReaderTopBar.tsx
git commit -m "$(cat <<'EOF'
fix(reader-top-bar): show compact title and chapter on mobile

Was hidden sm:block, removing orientation entirely below 640px. Now
shown always, with smaller font on mobile (15px / 11px) scaling to
18px / 12.5px on sm+. Truncates with ellipsis when long.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 12: PagesStrip Snap Mandatory

**Goal:** Replace `snap-proximity` with `snap-mandatory` for robust thumbnail snapping during horizontal scroll on mobile.

**Files:**
- Modify: `src/components/reader/PagesStrip.tsx:21`

- [ ] **Step 1: Update snap-x utility**

In `src/components/reader/PagesStrip.tsx`, line 21, replace:

```tsx
<div ref={stripRef} className="flex gap-1.5 overflow-x-auto pb-1 snap-x snap-proximity">
```

with:

```tsx
<div ref={stripRef} className="flex gap-1.5 overflow-x-auto pb-1 snap-x snap-mandatory">
```

- [ ] **Step 2: Verify scroll snap on mobile**

Open a chapter in the reader. Scroll the thumbnail strip (at the bottom) horizontally on a mobile viewport.

Expected: each thumbnail snaps cleanly to alignment when released, even with a small flick. Previously (`snap-proximity`) the strip could rest between thumbnails.

- [ ] **Step 3: Verify desktop scroll still smooth**

On 1280px viewport, scroll the strip via mouse wheel or trackpad.

Expected: snap still works, smooth experience.

- [ ] **Step 4: Commit**

```bash
git add src/components/reader/PagesStrip.tsx
git commit -m "$(cat <<'EOF'
fix(pages-strip): use snap-mandatory for robust thumbnail snapping

Was snap-proximity which sometimes left the strip resting between
thumbnails after a flick. snap-mandatory always settles on a
thumbnail, giving a more deliberate feel on mobile.

Co-Authored-By: Claude Haiku 4.5 <noreply@anthropic.com>
EOF
)"
```

---

## Task 13: Final Verification & Push

**Goal:** Run the full type-check + build, manually test all fixes against the spec acceptance checklist, then push branch `test` to origin.

- [ ] **Step 1: Run type-check**

Run: `npx tsc --noEmit`

Expected: zero errors.

- [ ] **Step 2: Run build**

Run: `npm run build`

Expected: build succeeds. No Tailwind compilation errors. Bundle output written to `dist/`.

- [ ] **Step 3: Run lint**

Run: `npm run lint`

Expected: no new errors introduced. Pre-existing warnings acceptable.

- [ ] **Step 4: Manual acceptance test against spec checklist**

Run: `npm run dev`. Open `http://localhost:5173` in Chrome with DevTools responsive mode set to iPhone SE (375px).

Go through each spec acceptance item:

- [ ] PageEdge: tap left/right edges advances page on mobile, NO visible button overlay
- [ ] PageEdge: desktop unchanged (visible buttons remain) — resize to 1024px to verify
- [ ] HomePage: content not crushed, padding visually balanced at 375px
- [ ] BottomNav: labels readable, touch targets feel comfortable
- [ ] BottomNav: safe-area inset applied (verify via DevTools inspecting `padding-bottom`)
- [ ] Trending shelf: skeleton appears instantly, no white flash (use slow 3G network throttling)
- [ ] Hero: cover stacks above meta on mobile, meta readable below
- [ ] Shelf grids: 1 col on small phone (375), 2 col at 640px, 3+ on tablet
- [ ] ReaderTopBar: chapter title visible (truncated if needed) on mobile
- [ ] PagesStrip: scroll snaps cleanly to each thumbnail
- [ ] Hero cover: first paint is fast (verify in Network tab — Hero first cover has `loading="eager"`)

If any item fails, fix it before proceeding to push.

- [ ] **Step 5: Push branch to origin**

Run: `git push origin test`

Expected: push succeeds. Branch `test` on GitHub now has all the fix commits.

- [ ] **Step 6: Trigger Netlify rebuild**

Tell the user to manually trigger a Netlify rebuild on the `test` branch deploy preview (or whichever Netlify environment is linked to this branch). Verify the fixes appear on the live URL from an actual mobile device.

If Netlify is currently configured to deploy `main` only, the user can either:
- Deploy a preview from the test branch via Netlify dashboard ("Deploys" → "Deploy from a branch")
- Merge to `main` when ready (per the test-branch-first workflow)

- [ ] **Step 7: Final commit (if any fixup was needed in Step 4)**

If Step 4 surfaced issues that required fixes:

```bash
git add -A
git commit -m "fix(mobile): address acceptance test findings"
git push origin test
```

If no fixup was needed, skip this step.

---

## Spec Coverage Map

| Spec Decision | Implementing Task |
|---|---|
| Reader tap zones invisible mobile | Task 6 |
| Trending placeholderData skeleton | Task 7 + Task 8 |
| BottomNav ≥56px targets, label always visible | Task 4 |
| Hero stacked mobile (cover above 280px max) | Task 10 |
| Shelf grid 1/2/3/4 breakpoints | Task 9 |
| ReaderTopBar compact title | Task 11 |
| PagesStrip snap-mandatory | Task 12 |
| CoverImage Hero loading="eager" | Task 2 + Task 10 (consumer) |
| Safe area: viewport-fit=cover + pb-safe utility | Task 1 + Task 4 + Task 5 |
| HomePage responsive padding | Task 3 |

All 10 spec decisions are covered.

---

## Notes for Implementing Engineer

- **TDD substitution:** This plan does not include automated tests because every change is a UI-responsive tweak. The "verify in DevTools" step in each task is the equivalent test. Run dev server (`npm run dev`) and use Chrome's responsive mode (Cmd+Shift+M) throughout.
- **Commits are atomic:** Each task ends with one commit. If you abandon mid-task, you can resume cleanly because the previous task is fully committed.
- **Branch:** Stay on `test` throughout. Do NOT merge to `main` — the user does that explicitly when satisfied.
- **`fetchPriority` typing:** If TypeScript complains in Task 2, the lowercase HTML attribute `fetchpriority` always works via JSX spread as a fallback. Both are valid for runtime React.
- **Skeleton sentinel collision:** Negative IDs are assumed unused by Suwayomi's `listTrending`. If a real manga ever returned negative ID, skeleton detection would misfire. Acceptable risk per spec.
- **Hero cover scaling:** The transform-based scaling on HeroCovers (Task 10) is a pragmatic shortcut. A fully responsive POSITIONS array would be cleaner but invasive. Revisit if mobile cover positioning feels off.
