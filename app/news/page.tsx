'use client';
import { SiteHeader, SiteFooter } from '../components/site-chrome';
import { useMarket } from '../components/use-market';
import { NewsSection } from '../components/news-feed';
import Link from 'next/link';
import '../capital.css';
export default function Page() {
  const market = useMarket();
  return <div className="lj-site"><SiteHeader /><main className="lj-detail-page"><div className="lj-wrap lj-breadcrumb"><Link prefetch={false} href="/">首页</Link><span aria-hidden="true">›</span><span>热点快讯</span></div><NewsSection data={market.data} loading={market.loading} error={market.error} refresh={market.refresh} /></main><SiteFooter /></div>;
}
