# Mobile UX/UI Bug Fixes — Design Spec

**Date:** 2026-05-11
**Branch:** `test`
**Status:** Approved, pending implementation plan

## Goal

Fix mobile UX/UI regressions discovered during Netlify production deploy. App is usable on desktop but several critical interactions are broken or degraded on mobile viewports (<640px).

## Background

User reported these symptoms after Netlify deploy:
- Reader prev/next buttons cover manga page content
- "Cosa legge l'Italia" (trending shelf on Home) is slow to first paint
- Generic mobile UX/UI problems

Audit confirmed 12 concrete bugs across 2 CRITICAL, 7 HIGH, and 4 MED severity.

## Decisions Made During Brainstorming

| # | Topic | Decision |
|---|-------|----------|
| 1 | Reader PageEdge mobile behavior | Invisible tap zones (`opacity-0` mobile, no visible UI) |
| 2 | Trending slow first load fix | React Query `placeholderData` skeleton items, fetch in background |
| 3 | BottomNav touch targets | Increase height ≥56px, larger icons, label always visible |
| 4 | Hero mobile layout | Stacked: cover above (max 280px), meta below |
| 5 | Shelf grid breakpoints | `1 / 2 / 3 / 4` cols at `<640 / sm / md / lg+` |
| 6 | ReaderTopBar mobile | Remove `hidden sm:block`, add truncate compact title |
| 7 | PagesStrip snap | `scroll-snap-type: x mandatory` |
| 8 | CoverImage Hero | `loading="eager"` for LCP optimization |
| 9 | Safe area iOS | `viewport-fit=cover` meta + tailwind `pb-safe` / `pt-safe` utilities |
| 10 | HomePage padding | `px-4 sm:px-6 md:px-9` (responsive) |

## Architecture

- All work happens on branch `test`
- Fixes grouped into semantic commits (one logical group per commit)
- No new runtime dependencies
- Tailwind config extended with custom safe-area plugin (CSS env vars)
- Component-level changes only, no architectural restructuring

## Files Changed

| File | Modification | Severity |
|------|--------------|----------|
| `index.html` | Add `viewport-fit=cover` to viewport meta | HIGH |
| `tailwind.config.ts` | Custom plugin adding `pb-safe`, `pt-safe`, `pl-safe`, `pr-safe` utilities backed by `env(safe-area-inset-*)` | HIGH |
| `src/components/reader/PageEdge.tsx` | Add responsive: visible on `md+`, invisible tap zones below `md` (keep `pointer-events-auto`) | CRITICAL |
| `src/components/reader/PagesStrip.tsx` | Replace existing `snap-x` (proximity) with `snap-x snap-mandatory` Tailwind utility for robust thumbnail snapping | MED |
| `src/components/reader/ReaderTopBar.tsx` | Remove `hidden sm:block`, render compact chapter label with truncate on small viewports | MED |
| `src/components/layout/BottomNav.tsx` | Container `h-16` (64px), `pb-safe` for safe area; icons `h-6 w-6`; labels `text-xs` always visible | HIGH |
| `src/components/layout/AppShell.tsx` | Update bottom padding to account for nav + safe area: `pb-[calc(4rem+env(safe-area-inset-bottom))]` | HIGH |
| `src/components/home/Hero.tsx` | Below `md`: stacked layout (`flex flex-col`), cover above meta | HIGH |
| `src/components/home/HeroCovers.tsx` | Apply `max-h-[280px]` on mobile, pass `priority` prop to Hero CoverImage | HIGH |
| `src/components/home/Shelf.tsx` | Grid: `grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4` | HIGH |
| `src/pages/HomePage.tsx` | `px-9` → `px-4 sm:px-6 md:px-9` on outer container | CRITICAL |
| `src/hooks/useTrending.ts` | Add `placeholderData` returning 5 skeleton items (matches expected shape, marked with `isSkeleton: true` flag) | HIGH |
| `src/components/ui/CoverImage.tsx` | Accept optional `priority?: boolean` prop, sets `loading="eager"` and `fetchpriority="high"` when true | MED |

## Data Flow — Trending Skeleton

```
HomePage mount
  ↓
useTrending() invoked
  ↓
React Query returns placeholderData (5 skeleton items) on first render
  ↓
Shelf renders 5 skeleton cards immediately (no white flash, no layout shift)
  ↓
React Query fires network request in background
  ↓
Real data arrives → swap skeleton → real cards (seamless)
```

`placeholderData` is a built-in React Query feature; no localStorage, no IndexedDB, no manual cache management. Data is not persisted across sessions in this iteration (deferred to a future improvement if needed).

## Skeleton Item Shape

Reuse existing `MangaCardItem` type. Skeleton entries have:
- `id: -1, -2, -3, -4, -5` (sentinel negative IDs, never collide with real IDs)
- `title: ''`
- `coverUrl: null`
- `isSkeleton: true` (new optional flag consumed by `TrendingCard` / `Shelf` to render skeleton variant instead of broken state)

If adding a flag complicates the type contract, alternative: detect sentinel negative ID directly in the card component.

## Tailwind Safe-Area Plugin

Inline plugin in `tailwind.config.ts`:

```ts
plugin(({ addUtilities }) => {
  addUtilities({
    '.pb-safe': { paddingBottom: 'env(safe-area-inset-bottom)' },
    '.pt-safe': { paddingTop: 'env(safe-area-inset-top)' },
    '.pl-safe': { paddingLeft: 'env(safe-area-inset-left)' },
    '.pr-safe': { paddingRight: 'env(safe-area-inset-right)' },
  });
});
```

Requires `import plugin from 'tailwindcss/plugin'`.

## Error Handling

No new error paths. Skeleton state is purely a render placeholder. Network errors, retry logic, and stale cache behavior remain as currently implemented in React Query config.

## Testing Strategy

Manual mobile testing only — no unit tests added for these fixes (UI-only, responsive layout, low logic complexity).

**Test matrix:**
1. **iPhone Safari** (latest iOS) — verify safe area insets respected, BottomNav clears home indicator
2. **Chrome Android** — verify touch targets ≥44px, BottomNav usable
3. **Chrome DevTools responsive** at 375px viewport — verify all layouts

**Acceptance checklist per fix:**
- [ ] PageEdge: tap left/right edges advances page on mobile, NO visible button overlay
- [ ] PageEdge: desktop unchanged (visible buttons remain)
- [ ] HomePage: content not crushed, padding visually balanced at 375px
- [ ] BottomNav: no overlap with iOS home indicator, labels readable
- [ ] BottomNav: touch targets feel comfortable (no missed taps)
- [ ] Trending shelf: skeleton appears instantly, no white flash
- [ ] Hero: cover stacks above meta on mobile, meta is readable
- [ ] Shelf grids: 1 col on small phone, 2 col on large phone, 3+ on tablet
- [ ] ReaderTopBar: chapter title visible (truncated if needed) on mobile
- [ ] PagesStrip: scroll snaps cleanly to each thumbnail
- [ ] Hero cover: first paint is fast (LCP < 2.5s on mid-range mobile)
- [ ] iOS notch: no content bleeding under notch on Hero / TopBar

## Out of Scope

- localStorage cache for Trending (deferred)
- Service worker / offline support (deferred)
- Tablet-specific layouts (md range works, no fine tuning)
- Desktop redesign (no changes to desktop layouts)
- Reader gesture refinement beyond tap zones (e.g., pinch zoom, double-tap zoom)
- Unit tests for responsive behavior

## Risks

- **Tap zone UX discoverability:** Invisible tap zones rely on user discovering them via trial. Mitigation: optional one-time hint overlay on first reader open (deferred, future iteration).
- **Skeleton ID collision:** Negative IDs assumed unused by real data. Verify Suwayomi never returns negative manga IDs in `listTrending`.
- **Safe area calc():** Older browsers without `env()` support degrade to `padding-bottom: 0`. Acceptable, target browsers support it.
