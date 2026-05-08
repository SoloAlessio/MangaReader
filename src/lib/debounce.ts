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
