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
