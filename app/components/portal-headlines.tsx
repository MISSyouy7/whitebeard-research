'use client';
import Link from 'next/link';
import type { MarketData } from '../../lib/market-types';
import { stamp } from './market-ui';
import { usePublicNews } from './use-public-news';

export function PortalHeadlines({ initial }: { initial?: MarketData['news'] }) {
  // Defer network requests until the lightweight homepage has rendered.
  const { news } = usePublicNews(initial, { delay: 1500, snapshotFallback: true });
  const headlines = news?.items.slice(0, 2) ?? [];
  return <>
    {headlines.length > 0 && <ul className="lj-portal-headlines">{headlines.map(item => <li key={item.id}><a href={item.url} target="_blank" rel="noopener noreferrer"><time dateTime={item.publishedAt}>{stamp(item.publishedAt, false)}</time><span>{item.title}</span><b aria-hidden="true">↗</b></a></li>)}</ul>}
    <div className="lj-portal-meta"><span>{news?.fetchedAt ? `获取于 ${stamp(news.fetchedAt, false)}` : '数据待更新'}</span><Link prefetch={false} href="/news/">全部快讯 →</Link></div>
  </>;
}
