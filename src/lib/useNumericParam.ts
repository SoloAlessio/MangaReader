// src/lib/useNumericParam.ts — helper per parsare React Router :id come number
import { useParams } from 'react-router-dom';

/**
 * Estrae un parametro di rotta come numero. Ritorna `undefined` se assente o
 * non parsabile a intero positivo.
 */
export function useNumericParam(name: string): number | undefined {
  const params = useParams<Record<string, string | undefined>>();
  const raw = params[name];
  if (typeof raw !== 'string') return undefined;
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}
