import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
test('mobile shortcuts link to the static A-share map, while research remains available', () => {
  const nav = read('app/components/navigation.tsx');
  const mobile = nav.match(/const mobile = \[([\s\S]*?)\] as const;/)[1];
  assert.deepEqual([...mobile.matchAll(/name: '([^']+)'/g)].map(m => m[1]), ['首页','涨停','快讯','推演','地图']);
  assert.ok(nav.includes('/map/`'));
  assert.ok(nav.includes('href="/research/"'));
  assert.ok(nav.includes('aria-label="A股版图"'));
  const industry = read('public/industry/index.html');
  const bottom = industry.match(/<nav class="industry-bottom-nav"[^>]*>([\s\S]*?)<\/nav>/)[1];
  assert.deepEqual([...bottom.matchAll(/<a[^>]+>([^<]+)<\/a>/g)].map(m => m[1]), ['首页','涨停','快讯','推演','地图']);
  assert.ok(bottom.includes('href="../map/"'));
  assert.ok(industry.includes('href="../research/"'));
  assert.ok(read('public/map/index.html').includes('A股版图'));
});
