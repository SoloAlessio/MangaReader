// src/hooks/usePrefetchPage.ts — preload images via <link rel="preload">
import { useEffect } from 'react';

export function usePrefetchPage(urls: string[] | undefined, currentIdx: number, ahead = 2) {
  useEffect(() => {
    if (!urls || !urls.length) return;
    const links: HTMLLinkElement[] = [];
    for (let i = 1; i <= ahead; i++) {
      const url = urls[currentIdx + i];
      if (!url) continue;
      const link = document.createElement('link');
      link.rel = 'preload';
      link.as = 'image';
      link.href = url;
      document.head.appendChild(link);
      links.push(link);
    }
    return () => {
      for (const l of links) {
        if (l.parentNode) l.parentNode.removeChild(l);
      }
    };
  }, [urls, currentIdx, ahead]);
}
