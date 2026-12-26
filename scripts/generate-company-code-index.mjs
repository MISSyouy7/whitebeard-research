// Derive only the stock IDs already publicly present in the atlas.
import { readFileSync, writeFileSync } from 'node:fs';
const input = new URL('../public/map/index.html', import.meta.url);
const output = new URL('../lib/company-code-index.mjs', import.meta.url);
const html = readFileSync(input, 'utf8');
const found = /^const STOCKS=(\[.*\]);$/m.exec(html);
if (!found) throw new Error('Company records could not be read from atlas');
const rows = JSON.parse(found[1]);
const ids = [...new Set(rows.map(row => row[0]))].sort((a,b) => a-b);
if (!ids.length || ids.some(code => !Number.isInteger(code) || code < 0 || code > 999999)) throw new Error('Invalid company code');
const ranges = [];
for (const id of ids) {
  const tail = ranges.at(-1);
  if (tail && tail[1] + 1 === id) tail[1] = id;
  else ranges.push([id,id]);
}
writeFileSync(output, '// Generated from the public atlas company list. Do not edit.\nexport const companyCodeRanges = ' + JSON.stringify(ranges) + ';\n');
