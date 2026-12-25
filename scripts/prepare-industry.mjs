import {mkdirSync, readFileSync, readdirSync, writeFileSync, rmSync} from 'node:fs';
import {validIssue,first} from '../public/industry/editions.js';
const src='content/industry-lab',out='public/industry/issues';
const items=[first], used=new Set([first.title]);
let latestIssue=null;
mkdirSync(out,{recursive:true});
for(const file of readdirSync(out)){
 if(/^(catalog|latest|\d{4}-\d\d-\d\d)\.json$/.test(file))rmSync(out+'/'+file);
}
for(const name of readdirSync(src).filter(n=>n.endsWith('.json')).sort()){
 const day=name.slice(0,-5);
 let x;
 try{x=JSON.parse(readFileSync(src+'/'+name,'utf8'))}catch{throw new Error('Invalid industry issue: '+name)}
 if(!validIssue(x,day))throw new Error('Check issue schema, sources and closing time: '+name);
 const title=x.title.join('');
 const signature=JSON.stringify(x.chapters.map(c=>c.question));
 if(used.has(title)||used.has(signature))throw new Error('Duplicated industry case: '+name);
 used.add(title);used.add(signature);
 writeFileSync(out+'/'+name,JSON.stringify(x)+'\n');
 items.push({date:day,title});
 latestIssue=x;
}
writeFileSync(out+'/catalog.json',JSON.stringify(items,null,2)+'\n');
const bundle=JSON.stringify({catalog:items,issue:latestIssue});
writeFileSync(out+'/latest.json',bundle+'\n');
// Inline only the checked, public editorial bundle. Escape '<' so JSON cannot end its script element.
const htmlPath='public/industry/index.html';
const initial=readFileSync(htmlPath,'utf8');
const marker=/<script id="industry-initial" type="application\/json">[\s\S]*?<\/script>/;
if(!marker.test(initial))throw new Error('Missing industry initial-data marker');
writeFileSync(htmlPath,initial.replace(marker,()=>'<script id="industry-initial" type="application/json">'+bundle.replace(/</g,'\\u003c')+'</script>'));
// Give the homepage the same edition as the game without shipping the full archive.
writeFileSync('lib/industry-latest.json', JSON.stringify(items.at(-1), null, 2)+'\n');
console.log('Industry cases: '+items.length+'; latest '+items.at(-1).date);
