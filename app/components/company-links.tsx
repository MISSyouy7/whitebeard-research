import { companyProfileHref, industryResearchHref } from '../../lib/company-links.mjs';

const basePath = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? '';

export function CompanyProfileLink({ code, name }: { code: string; name: string }) {
  const href = companyProfileHref(code, basePath);
  if (!href) return <span className="lj-company-unavailable" title="当前 A股版图名录没有该代码，可通过外部行情或公司公告继续核实">版图未收录</span>;
  return <a className="lj-company-link" href={href} aria-label={`查看${name}（${code}）的公司资料`} title="进入 A股版图公司档案；以最新公告为准">公司资料 <span aria-hidden="true">→</span></a>;
}

export function IndustryResearchLink({ industry }: { industry: string }) {
  const href = industryResearchHref(industry, basePath);
  if (!href) return null;
  return <a className="lj-company-link" href={href} aria-label={`按${industry}行业检索研究`} title="按行业关键词搜索研究档案，不代表已有该公司研究">查行业研究 <span aria-hidden="true">→</span></a>;
}
