import { companyCodeRanges } from "./company-code-index.mjs";

export function hasCompanyProfile(code) {
  if (typeof code !== "string" || !/^\d{6}$/.test(code)) return false;
  const id = Number(code);
  let left = 0, right = companyCodeRanges.length - 1;
  while (left <= right) {
    const mid = (left + right) >>> 1;
    const [start, end] = companyCodeRanges[mid];
    if (id < start) right = mid - 1;
    else if (id > end) left = mid + 1;
    else return true;
  }
  return false;
}

// The atlas already exposes a hash deep link to its company profile.
// Keep the static map and its data untouched; no requests until a visitor clicks.
export function companyProfileHref(code, basePath = '') {
  return hasCompanyProfile(code) ? `${basePath}/map/#stock/${code}` : null;
}

// The research archive filters by literal keyword. An industry classification
// is only a search clue, not evidence of any company-specific coverage.
export function industryResearchHref(industry, basePath = '') {
  const keyword = typeof industry === 'string' ? industry.trim() : '';
  return keyword && keyword !== '未分类' ? `${basePath}/research/?q=${encodeURIComponent(keyword)}` : null;
}
