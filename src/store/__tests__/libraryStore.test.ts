import { describe, it, expect, beforeEach } from 'vitest';
import { useLibraryStore, migrateLibraryV1toV2 } from '../libraryStore';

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

describe('migrateLibraryV1toV2', () => {
  it('azzera savedIds e progress quando fromVersion < 2', () => {
    const old = {
      savedIds: ['d1c0d3f9-f359-467c-8474-0b2ea8e06f3d'],
      progress: { 'old-uuid': { lastChapterId: 'cuid', lastPage: 5, updatedAt: '2024-01-01T00:00:00Z' } },
    };
    expect(migrateLibraryV1toV2(old, 1)).toEqual({ savedIds: [], progress: {} });
  });
  it('preserva lo stato quando fromVersion >= 2', () => {
    const current = { savedIds: ['1'], progress: {} };
    expect(migrateLibraryV1toV2(current, 2)).toBe(current);
  });
});
