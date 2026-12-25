import Link from "next/link";
import type { MarketData } from "../../lib/market-types";
export function MarketSummary({ data }: { data: MarketData | null }) {
  const pool = data?.limitUp;
  const stats = [
    ["涨停家数", pool?.summary?.total, "只", "股池内个股数量", "all"],
    ["首板", pool?.summary?.firstBoard, "只", "连续涨停第一天", "first-board"],
    ["连板家数", pool?.summary?.consecutive, "只", "连续涨停超过一天", "consecutive"],
    ["最高连板", pool?.summary?.highest, "板", "股池内最高高度", "highest"],
  ] as const;

  return <div className="lj-market-cards">
    {stats.map(([label, value, unit, hint, filter]) => (
      <div key={label}><Link prefetch={false} className="lj-market-card-link" href={`/limit-up/#${filter}`} aria-label={`${label}，查看股票明细`}>
        <span>{label} <span aria-hidden="true">↗</span></span>
        <strong>{value ?? "—"}<small>{value === undefined ? "" : unit}</small></strong>
        <small>{value === undefined ? "等待数据连接" : hint}</small>
      </Link></div>
    ))}
  </div>;
}
