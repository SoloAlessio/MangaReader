// src/hooks/useToast.ts
import { useUiStore } from '@/store/uiStore';

export function useToast() {
  const push = useUiStore((s) => s.pushToast);
  const dismiss = useUiStore((s) => s.dismissToast);
  return { push, dismiss };
}
