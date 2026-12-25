'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MarketData } from '../../lib/market-types';
import { loadClientMarket, readMarketCache, writeMarketCache } from '../../lib/market-client.mjs';
import { emptyPool, snapshotMode } from './market-ui';

const basePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH || '';
const snapshotURL = process.env.NEXT_PUBLIC_MARKET_SNAPSHOT_URL || 'https://raw.githubusercontent.com/MISSyouy7/whitebeard-research/market-data/market.json';
export function useMarket() {
  const [data, setData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [requestedDate, setRequestedDate] = useState('');
  const [today, setToday] = useState('');
  const [attempt, setAttempt] = useState(0);
  const lastGood = useRef<MarketData | null>(null);
  useEffect(() => {
    let current: AbortController | null = null;
    let disposed = false;
    let busy = false;
    const refresh = async () => {
      if (busy || disposed) return;
      busy = true; current = new AbortController();
      setLoading(true);
      setToday(new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()));
      try {
        if (snapshotMode && !requestedDate && !lastGood.current) {
          const cached = readMarketCache();
          if (cached) { lastGood.current = cached; setData(cached); }
        }
        const result = await loadClientMarket({
          snapshotMode, snapshotURL, bundledURL: `${basePath}/data/market.json`,
          apiURL: `${basePath}/api/market${requestedDate ? `?date=${requestedDate}` : ''}`,
          requestedDate, previous: lastGood.current, signal: current.signal,
          onSnapshot: cached => {
            if (!disposed) { lastGood.current = cached; setData(cached); }
          },
        });
        if (!disposed) {
          lastGood.current = result; setData(result); setError(false);
          if (snapshotMode && !requestedDate) writeMarketCache(result);
        }
      } catch {
        if (!disposed) {
          const previous = lastGood.current;
          setData(previous ? { ...previous, news: { ...previous.news, status: 'stale' }, limitUp: !requestedDate || previous.limitUp.tradeDate === requestedDate ? { ...previous.limitUp, status: 'stale' } : emptyPool(previous.limitUp) } : null);
          setError(true);
        }
      } finally { busy = false; if (!disposed) setLoading(false); }
    };
    void refresh();
    const interval = setInterval(() => { if (document.visibilityState === 'visible') void refresh(); }, 60_000);
    const visibility = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { disposed = true; current?.abort(); clearInterval(interval); document.removeEventListener('visibilitychange', visibility); };
  }, [requestedDate, attempt]);
  const refresh = useCallback(() => setAttempt(value => value + 1), []);
  const selectDate = (date: string) => {
    setData(previous => previous ? { ...previous, limitUp: emptyPool(previous.limitUp) } : null);
    setRequestedDate(date);
  };
  return { data, loading, error, requestedDate, selectDate, today, refresh };
}
