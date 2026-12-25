import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const read = path => readFileSync(new URL('../public/map/' + path, import.meta.url));
const html = read('index.html').toString('utf8');
const version = html.match(/const PACK="([a-f0-9]+\/)"\s*;/)[1];
const data = file => JSON.parse(read(version + file));
const field = (before, after) => {
  const pos = html.indexOf(before);
  const end = html.indexOf(after, pos + before.length);
  assert.ok(pos >= 0 && end > pos);
  return JSON.parse(html.slice(pos + before.length, end));
};

test('The homepage does not load the atlas, and mobile overview stays below 350 KB compressed', () => {
  const portal = readFileSync(new URL('../app/components/market-dashboard.tsx', import.meta.url), 'utf8');
  assert.match(portal, /<a [^>]*href=[^>]*\/map\//);
  assert.doesNotMatch(portal, /<iframe|preload.*\/map\//);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+stylesheet/);
  assert.match(html, /href="\.\.\/"[^>]+返回路见资本官网/);
  assert.ok(gzipSync(html).length + read(version + 'relief-768.webp').length <= 350000);
});

test('Every searchable stock resolves to one area and one complete company record', () => {
  const provinces = field('const ATLAS={provinces:', ',coast:');
  const cities = field('cities:', '.map(([id,p,name,n,x,y,l,r,b,alias,chunk])');
  const towns = field('ATLAS.towns=', '.map(([id,par,name,x,y])');
  const search = field('const STOCKS=', ';\n');
  const locations = cities.concat(towns);
  const regions = new Map(provinces.map(p => [p.id, data('p' + p.id.slice(0,2) + '.json')]));
  const chunks = new Map();
  const listed = new Set();
  assert.equal(regions.size, 34);
  assert.ok(search.length > 5000);
  for (const entry of cities) {
    const [id,p] = entry, chunk = entry.at(-1);
    assert.ok(regions.get(p)[1][id], id);
    if (chunk < 0 || chunks.has(chunk)) continue;
    chunks.set(chunk,data('c'+chunk+'.json'));
  }
  for (const [num,name,ix] of search) {
    const code = String(num).padStart(6,'0');
    assert.ok(!listed.has(code) && name,code);
    listed.add(code);
    const city = ix < cities.length ? cities[ix] : cities[locations[ix][1]];
    const profile = chunks.get(city.at(-1))[city[0]][1][code];
    assert.ok(profile[0] && profile[1] && profile[4] && profile[5], code);
  }
  assert.equal(data('aliases.json').length, towns.length);
  const extended = [0,1,2,3].flatMap(i=>data('find'+i+'.json').map(v=>v[0]));
  assert.deepEqual(new Set(extended),listed);
  for (const key of ['hz','sh','nm','su','sz','sc']) {
    for (const channel of ['id','z']) assert.equal(read(version+key+'-'+channel+'.webp').toString('ascii',8,12),'WEBP');
  }
});
