// Shared browser/server normalizer for the existing anonymous public news source.
export const NEWS_SOURCE = { name: '东方财富 · 7×24快讯', url: 'https://kuaixun.eastmoney.com/' };
const clean = value => String(value ?? '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').trim();
export const PUBLIC_NEWS_URL = 'https://np-weblist.eastmoney.com/comm/web/getFastNewsList?client=web&biz=web_724&fastColumn=102&sortEnd=&pageSize=40&req_trace=1';

function safeNewsUrl(raw, code) {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && !url.username && !url.password && (!url.port || url.port === '443') && (url.hostname === 'eastmoney.com' || url.hostname.endsWith('.eastmoney.com'))) return url.href;
  } catch {}
  return /^\d+$/.test(String(code)) ? `https://finance.eastmoney.com/a/${code}.html` : NEWS_SOURCE.url;
}

/** @returns {import('./market-types').MarketData['news']} */
export function normalizeNews(payload, now = new Date()) {
  const rows = payload?.data?.fastNewsList;
  if (!Array.isArray(rows)) throw new Error('快讯数据结构异常');
  const seen = new Set();
  const items = rows.flatMap(row => {
    if (!row || typeof row !== 'object') return [];
    const title = clean(row.title || row.summary).slice(0, 300);
    const rawTime = String(row.showTime || row.updateTime || '');
    const time = Date.parse(/(?:Z|[+-]\d{2}:?\d{2})$/.test(rawTime) ? rawTime : rawTime.replace(' ', 'T') + '+08:00');
    const id = String(row.code || row.id || title);
    if (!title || !Number.isFinite(time) || time > +now + 300_000 || seen.has(id)) return [];
    seen.add(id);
    return [{ id, title, summary: clean(row.summary).slice(0, 600), publishedAt: new Date(time).toISOString(), url: safeNewsUrl(row.shareUrl || row.url, row.code), important: Number(row.titleColor) === 3 || row.titleColor === 'red', source: NEWS_SOURCE.name }];
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, 40);
  if (rows.length && !items.length) throw new Error('快讯没有有效时间戳');
  return { status: 'ok', source: NEWS_SOURCE, fetchedAt: now.toISOString(), latestAt: items[0]?.publishedAt ?? null, items };
}

// A browser may be blocked by CORS or the source may be temporarily offline.
// No credentials, cookies, visitor referrer, or user-supplied data are sent.
/** @param {{fetcher?: typeof fetch, signal?: AbortSignal, timeoutMs?: number, now?: Date}} [options] */
export async function fetchPublicNews({ fetcher = fetch, signal, timeoutMs = 5000, now = new Date() } = {}) {
  signal?.throwIfAborted();
  const controller = new AbortController();
  let timer;
  let rejectAbort;
  const aborted = new Promise((_, reject) => { rejectAbort = reject; });
  const stop = reason => { controller.abort(reason); rejectAbort(reason); };
  const parentAbort = () => stop(signal.reason || new DOMException('Aborted', 'AbortError'));
  signal?.addEventListener('abort', parentAbort, { once: true });
  timer = setTimeout(() => stop(new DOMException('News request timed out', 'TimeoutError')), timeoutMs);
  try {
    const request = (async () => {
      const response = await fetcher(PUBLIC_NEWS_URL, { signal: controller.signal, cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('News HTTP ' + response.status);
      const news = normalizeNews(await response.json(), now);
      if (!news.items.length || +now - Date.parse(news.latestAt) > 24 * 3600000) throw new Error('News feed is empty or old');
      return news;
    })();
    return await Promise.race([request, aborted]);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', parentAbort);
  }
}

// Never replace a newer headline with an older upstream cache. A successful
// check with the same newest publication may refresh the acquisition timestamp.
/** @param {import('./market-types').MarketData['news'] | undefined} current
 * @param {import('./market-types').MarketData['news'] | undefined} incoming
 * @returns {import('./market-types').MarketData['news'] | undefined}
 */
export function preferNews(current, incoming) {
  if (!incoming?.items?.length) return current;
  if (!current?.items?.length) return incoming;
  if (Date.parse(incoming.latestAt) < Date.parse(current.latestAt)) return current;
  if (incoming.latestAt === current.latestAt && (Date.parse(incoming.fetchedAt) < Date.parse(current.fetchedAt) || (incoming.fetchedAt === current.fetchedAt && current.status === 'ok' && incoming.status !== 'ok'))) return current;
  return incoming;
}
