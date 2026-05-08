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
