import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { companyProfileHref, industryResearchHref, hasCompanyProfile } from '../lib/company-links.mjs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('company profile links preserve exchange codes and native atlas hash format', () => {
  for (const code of ['000001','300127','600519','920113']) {
    assert.equal(companyProfileHref(code), '/map/#stock/' + code);
    assert.equal(companyProfileHref(code, '/preview'), '/preview/map/#stock/' + code);
  }
  assert.equal(companyProfileHref('300127?x=1'), null);
  assert.equal(companyProfileHref('00001'), null);
  assert.equal(companyProfileHref('999999'), null);
  const atlas = read('public/map/index.html');
  assert.match(atlas, /if\(k==='stock'&&Object\.hasOwn\(byId,v\)\)/);
  const ids = JSON.parse(/^const STOCKS=(\[.*\]);$/m.exec(atlas)[1]).map(row => String(row[0]).padStart(6, '0'));
  assert.equal(ids.length, new Set(ids).size);
  for (const code of ids) assert.equal(hasCompanyProfile(code), true);
});

test('research links use only the actual industry keyword, safely encoded', () => {
  const href = industryResearchHref('软件开发');
  assert.equal(new URL(href, 'https://example.com').searchParams.get('q'), '软件开发');
  assert.equal(industryResearchHref('未分类'), null);
  assert.equal(industryResearchHref(' '), null);
  assert.equal(new URL(industryResearchHref('A&B #', '/preview'), 'https://example.com').searchParams.get('q'), 'A&B #');
});

test('both mobile cards and desktop rows retain external quotes and expose internal links', () => {
  const review = read('app/components/limit-review.tsx');
  assert.equal((review.match(/<CompanyProfileLink code=\{stock\.code\}/g) || []).length, 2);
  assert.equal((review.match(/<IndustryResearchLink industry=\{stock\.industry\}/g) || []).length, 2);
  assert.equal((review.match(/href=\{stock\.url\} target="_blank"/g) || []).length, 2);
  assert.match(review, /按来源行业关键词检索，可能没有匹配/);
  const watch = read('app/components/watchlist.tsx');
  assert.match(watch, /<CompanyProfileLink code=\{saved\.code\}/);
  assert.match(watch, /保存在当前浏览器/);
  assert.match(read('app/components/site-search.tsx'), /hasCompanyProfile\(query\.trim\(\)\)/);
});
