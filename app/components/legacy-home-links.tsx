'use client';
import { useEffect } from 'react';
export function LegacyHomeLinks() {
  useEffect(() => {
    const route: Record<string, string> = { '#news': '/news/', '#limit-up': '/limit-up/', '#overview': '/overview/', '#research': '/research/' };
    const dest = route[window.location.hash];
    if (dest) window.location.replace((process.env.NEXT_PUBLIC_PAGES_BASE_PATH || '') + dest);
  }, []);
  return null;
}
