'use client';
import { useCallback, useEffect, useState } from 'react';
import type { MarketData } from '../../lib/market-types';
import { fetchPublicNews, preferNews } from '../../lib/public-news.mjs';
import { fetchMarketJSON } from '../../lib/market-client.mjs';
import { snapshotMode } from './market-ui';

const snapshotURL = process.env.NEXT_PUBLIC_MARKET_SNAPSHOT_URL || 'https://raw.githubusercontent.com/MISSyouy7/whitebeard-research/market-data/market.json';

// Keep the first render static and let public-data requests run in the
// background. Never keep polling a hidden page or block its interactions.
export function usePublicNews(fallback: MarketData['news'] | undefined, { delay = 0, snapshotFallback = false } = {}) {
  const [latest, setLatest] = useState<MarketData['news']>();
  const [attempt, setAttempt] = useState(0);
  const [checking, setChecking] = useState(false);
  useEffect(() => {
    if (!snapshotMode) return;
    let disposed = false;
    let controller: AbortController | null = null;
    let busy = false;
    const check = async () => {
      if (disposed || busy || document.visibilityState !== 'visible') return;
      busy = true;
      controller = new AbortController();
      setChecking(true);
      try {
        const result = await fetchPublicNews({ signal: controller.signal });
        if (!disposed) setLatest(previous => preferNews(previous, result));
      } catch {
        // The primary public endpoint may not allow cross-origin requests on
        // every network. Keep the real snapshot; use no workaround or proxy.
        if (snapshotFallback && !disposed && !controller.signal.aborted) {
          try {
            const result = await fetchMarketJSON(snapshotURL, { signal: controller.signal, timeoutMs: 4000 });
            if (!disposed) setLatest(previous => preferNews(previous, result.news));
          } catch { /* Existing dated fallback remains visible. */ }
        }
      } finally {
        busy = false;
        if (!disposed) setChecking(false);
      }
    };
    const first = setTimeout(check, delay);
    const interval = setInterval(check, 60_000);
    const visibility = () => { if (document.visibilityState === 'visible') void check(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { disposed = true; controller?.abort(); clearTimeout(first); clearInterval(interval); document.removeEventListener('visibilitychange', visibility); };
  }, [attempt, delay, snapshotFallback]);
  const refresh = useCallback(() => setAttempt(value => value + 1), []);
  return { news: preferNews(fallback, latest) as MarketData['news'] | undefined, checking, refresh };
}
