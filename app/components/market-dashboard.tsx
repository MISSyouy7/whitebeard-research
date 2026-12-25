import Link from 'next/link';
import { LegacyHomeLinks } from './legacy-home-links';
import { parseMarketData } from '../../lib/market-client.mjs';
import snapshot from '../../public/data/market.json';
import type { MarketData } from '../../lib/market-types';
import { stamp } from './market-ui';
import latestIssue from '../../lib/industry-latest.json';
import { MarketSummary } from './market-summary';

export function MarketDashboard() {
  // The build refreshes this public snapshot before exporting the site.
  // Render numbers in the initial HTML: no browser network request or polling on home.
  let data: MarketData | null = null;
  try {
    const parsed = parseMarketData(snapshot);
    data = { ...parsed, limitUp: { ...parsed.limitUp, status: parsed.limitUp.summary ? 'stale' : parsed.limitUp.status } };
  } catch { /* The links stay available even if the snapshot is unavailable. */ }
  const pool = data?.limitUp;
  const headlines = data?.news.items.slice(0, 2) ?? [];
  return <div className="lj-wrap lj-portal">
    <LegacyHomeLinks />
    <div className="lj-portal-heading">
      <div><span className="lj-kicker">路见资本 · 研究工作台</span><h1>今日市场</h1></div>
      <div className="lj-portal-date"><span>{pool?.tradeDate || '市场快照'}</span><small>北京时间</small></div>
    </div>
    <section className="lj-portal-panel lj-portal-limit" id="overview" aria-labelledby="overview-title">
      <Link prefetch={false} href="/limit-up/" className="lj-portal-panel-head"><span className="lj-portal-index">01</span><div><h2 id="overview-title">涨停复盘</h2><p>连板梯队 · 行业分布 · 个股明细</p></div><span className="lj-portal-arrow" aria-hidden="true">↗</span></Link>
      <MarketSummary data={data} />
      <div className="lj-portal-meta"><span>{pool?.fetchedAt ? `快照 ${stamp(pool.fetchedAt, false)}` : '数据待更新'}</span><Link prefetch={false} href="/overview/">市场总览 →</Link></div>
    </section>
    <section className="lj-portal-panel lj-portal-news" aria-labelledby="portal-news-title">
      <Link prefetch={false} href="/news/" className="lj-portal-panel-head"><span className="lj-portal-index">02</span><div><h2 id="portal-news-title">热点快讯</h2><p>7×24 市场动态 · 点击查看最新资讯</p></div><span className="lj-portal-arrow" aria-hidden="true">↗</span></Link>
      {headlines.length>0 && <ul className="lj-portal-headlines">{headlines.map(item=><li key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer"><time dateTime={item.publishedAt}>{stamp(item.publishedAt, false).split(' ').at(-1)}</time><span>{item.title}</span><b aria-hidden="true">↗</b></a></li>)}</ul>}
      <div className="lj-portal-meta"><span>{data?.news.fetchedAt ? `快照 ${stamp(data.news.fetchedAt, false)}` : '数据待更新'}</span><Link prefetch={false} href="/news/">全部快讯 →</Link></div>
    </section>
    <section className="lj-portal-secondary" aria-label="更多研究入口">
      <a className="lj-portal-panel lj-portal-secondary-card" href={`${process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? ''}/industry/`}><span className="lj-portal-index">03</span><div><h2>每日产业推演</h2><p>{latestIssue.date.slice(5).replace('-', '.')} · {latestIssue.title}</p></div><span className="lj-portal-arrow" aria-hidden="true">↗</span></a>
      <a className="lj-portal-panel lj-portal-secondary-card lj-portal-map" href={`${process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? ''}/map/`}>
        <span className="lj-portal-index">04</span><div><h2>产业地图</h2><p>按城市、行业或代码查 A 股公司</p></div>
        <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15" /></svg>
      </a>
      <Link prefetch={false} className="lj-portal-panel lj-portal-secondary-card" href="/research/"><span className="lj-portal-index">05</span><div><h2>产业研究</h2><p>研究档案 · 科技周刊 · AI 前沿</p></div><span className="lj-portal-arrow" aria-hidden="true">↗</span></Link>
    </section>
  </div>;
}
