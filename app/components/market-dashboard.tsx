import Link from 'next/link';
import { LegacyHomeLinks } from './legacy-home-links';
import { parseMarketData } from '../../lib/market-client.mjs';
import snapshot from '../../public/data/market.json';
import type { MarketData } from '../../lib/market-types';
import { stamp } from './market-ui';
import { GlassHero } from './glass-hero';
import { MarketSummary } from './market-summary';

export function MarketDashboard() {
  // The build refreshes this public snapshot before exporting the site.
  // Render numbers in the initial HTML: no browser network request or polling on home.
  let data: MarketData | null = null;
  try {
    const parsed = parseMarketData(snapshot);
    data = { ...parsed, limitUp: { ...parsed.limitUp, status: parsed.limitUp.summary ? 'stale' : parsed.limitUp.status } };
  } catch { /* The links stay available even if the snapshot is unavailable. */ }
  return <>
    <LegacyHomeLinks />
    <GlassHero data={data} loading={false} />
    <section className="lj-wrap lj-home-summary" id="overview" aria-labelledby="overview-title">
      <div className="lj-workspace-heading"><div><h2 id="overview-title">市场总览</h2><p>{data?.limitUp.fetchedAt ? `快照 ${stamp(data.limitUp.fetchedAt, false)} · 点击进入详情查看更新` : '点击数据，查看对应股票明细。'}</p></div><Link prefetch={false} className="lj-text-link" href="/overview/">完整市场总览 ↗</Link></div>
      <MarketSummary data={data} />
    </section>
  </>;
}
