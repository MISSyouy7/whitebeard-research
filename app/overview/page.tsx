'use client';
import { SiteHeader, SiteFooter } from '../components/site-chrome';
import { useMarket } from '../components/use-market';
import { MarketOverview } from '../components/market-overview';
import Link from 'next/link';
import '../capital.css';
export default function Page() {
  const market = useMarket();
  return <div className="lj-site"><SiteHeader /><main className="lj-detail-page"><div className="lj-wrap lj-breadcrumb"><Link prefetch={false} href="/">首页</Link><span aria-hidden="true">›</span><span>市场总览</span></div><MarketOverview data={market.data} loading={market.loading} refresh={market.refresh} /></main><SiteFooter /></div>;
}
