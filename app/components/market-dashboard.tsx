'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { useMarket } from './use-market';
import { GlassHero } from './glass-hero';
import { MarketSummary } from './market-summary';

export function MarketDashboard() {
  const { data, loading } = useMarket();
  useEffect(() => {
    const route: Record<string, string> = { '#news': '/news/', '#limit-up': '/limit-up/', '#overview': '/overview/', '#research': '/research/' };
    const dest = route[window.location.hash];
    if (dest) window.location.replace((process.env.NEXT_PUBLIC_PAGES_BASE_PATH || '') + dest);
  }, []);
  return <>
    <GlassHero data={data} loading={loading} />
    <section className="lj-wrap lj-home-summary" id="overview" aria-labelledby="overview-title">
      <div className="lj-workspace-heading"><div><h2 id="overview-title">市场总览</h2><p>点击数据，查看对应股票明细。</p></div><Link prefetch={false} className="lj-text-link" href="/overview/">完整市场总览 ↗</Link></div>
      <MarketSummary data={data} />
    </section>
  </>;
}
