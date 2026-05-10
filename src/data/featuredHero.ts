// src/data/featuredHero.ts — 3 manga curati per la hero (con fallback)
//
// IDs scoperti in Task 1 Step 3 via search nel source MangaWorld.
// Se uno di questi ID non è più valido (database Suwayomi ricreato,
// rinumerazione), HeroCovers fa fallback sui top 3 trending.
export const FEATURED_IDS: number[] = [
  17,  // Naruto
  1,   // One Piece
  43,  // Vagabond
];

export const FEATURED_STAMPS: Record<number, string> = {
  0: '忍',  // shinobi (Naruto)
  1: '海',  // mare (One Piece)
  2: '朱',  // vermilion (Vagabond)
};
