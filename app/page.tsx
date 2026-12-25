import Link from 'next/link';
import { SiteHeader, SiteFooter } from './components/site-chrome';
import { MarketDashboard } from './components/market-dashboard';
import './capital.css';
export default function Home() {
  return <div className="lj-site" id="top"><a className="lj-skip" href="#main-content">跳到正文</a><SiteHeader /><main id="main-content">
    <MarketDashboard />
    <section className="lj-wrap lj-home-link-grid" aria-label="更多研究入口">
      <Link prefetch={false} href="/news/"><strong>热点快讯</strong><small>进入全部快讯与主题筛选 ↗</small></Link>
      <Link prefetch={false} href="/limit-up/"><strong>涨停复盘</strong><small>查看连板、行业和个股 ↗</small></Link>
      <Link prefetch={false} href="/research/"><strong>产业研究</strong><small>查看周刊和专题档案 ↗</small></Link>
    </section>
    <section className="lj-about lj-wrap" id="about"><div><span className="lj-kicker">04 / 关于路见</span><h2>不止看见行情，<br /><span>更要读懂生意。</span></h2></div><div><p>路见资本，持续记录产业周期、资金迁徙与市场情绪。我们相信，有价值的研究来自可追溯的事实，也来自对自身判断的不断修正。</p><div className="lj-principles"><span><b>01</b>事实有来源</span><span><b>02</b>判断有依据</span><span><b>03</b>结论可验证</span></div></div></section>
  </main><SiteFooter /></div>;
}
