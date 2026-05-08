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
