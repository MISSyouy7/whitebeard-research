'use strict';
// Standalone checks: node scripts/compare-atlas.cjs <base checkout> <candidate checkout>
// Run with Node 22+ against trusted local checkouts only. The benchmark
// evaluates the map scripts and compares identical versions of the data.
// Evaluation exercises real search and hash routing. Local fixtures contain the
// committed regional JSON, not mocks. No server or network is needed.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict')
const {performance}=require('node:perf_hooks')
const {createHash}=require('node:crypto')
const js=s=>fs.readFileSync(s,'utf8')
function cut(s,from,to) {
 const i=s.indexOf(from),j=s.indexOf(to,i+from.length)
 assert(i>=0 && j>i,'Missing markers: '+from+' / '+to)
 return s.slice(i,j)
}
const provinceQueries=['深圳','上海','北京','贵州','乌兰察布','仁怀市','南山','长安','内蒙古','苏州','浦东新区','杭州','台湾','香港','澳门','厦门','甘孜','四川','南京','义乌','昆山','深圳市南山区','西安','海南','云南','青海']
const stockQueries=['平安银行','比亚迪','比亚','华','招商银行','中芯国际','新易盛','银河磁体','寒武纪','贵州茅台','贵州 茅台','盛弘股份','中际旭创','gzmt','BYD','payh','600','3007','920','半导体','汽车','农业','芯片','稀土','白酒','a','AI','互联网','机器人','ST','*ST','g','h','xyz---','🐱','  000001  ','sh600519','600519.SH','SZ000001','000001.SZ','430017','BJ920017','920017.BJ','123456789']
const queries=provinceQueries.concat(stockQueries)
function load(base) {
 const folder=path.join(base,'public/map')
 const html=js(path.join(folder,'index.html'))
 const parts=Array.from(html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g),m=>m[1])
 for(const part of parts)new (require('node:vm').Script)(part)
 const scripts=parts.join('\n')
 if(scripts.includes('const overviewTotals=')){
   assert(html.includes('<title>A股地图 · 路见资本</title>'))
   const first=parts.find(s=>s.includes('const overviewTotals='))
   assert(first&&!first.includes('const STOCKS=')&&first.includes('startOverview()'))
 }
 const source=scripts.slice(0,scripts.indexOf('const atlasUI='))
 const route=cut(scripts,'function readHash(','function directory(')
 const urlCalls=[]
 const get=async url=>{
  const filename=path.resolve(folder,url)
  assert(filename.startsWith(path.resolve(folder)+path.sep))
  urlCalls.push(url)
  return {ok:true,json:()=>JSON.parse(js(filename))}
 }
 const data=new Function('fetch','window','document','location',source+
   '\nfunction collect(hash){let out;const setFilter=()=>{};const navigate=(g,co)=>{out=[g,co?.code||null]};'+
   route+';readHash(hash);return out}\nreturn {PACK,rows,areas,A,T,P,C,cnCities,byId,matchAll,loadArea,extraWords,extraAliases,PRIOR,groupByArea,rootArea,collect}')(
     get,{addEventListener(){},dispatchEvent(){}},{body:{}},{hash:'#test'})
 const menu=cut(scripts,'function labelIndustry(', 'const countHtml=')
 const renderMenu=new Function('rows',menu+';let area,industry,markup;function pop(t,x){markup=x} return g=>{area=g;industry="";filterList();return markup}')(data.rows)
 return {data,folder,urlCalls,renderMenu}
}
function quantile(values,p){return +values.slice().sort((a,b)=>a-b)[Math.floor((values.length-1)*p)].toFixed(3)}
async function run(base){
 const {data:d,urlCalls,renderMenu}=load(base)
 const {P,C,T,rows,cnCities,A,areas,byId,PRIOR,matchAll,rootArea,collect}=d
 const hash=createHash('sha256'), save=o=>hash.update(JSON.stringify(o)+'\n')
 assert.equal(P.length,34);assert.equal(Object.keys(A).length,1+P.length+C.length+T.length)
 assert(rows.length>5000);assert.equal(Object.keys(byId).length,rows.length)
 for(const list of [P,C,cnCities]) {
   const all=list.flatMap(g=>g.all.map(c=>c.code));assert.equal(all.length,rows.length)
   assert.equal(new Set(all).size,rows.length)
 }
 for(const g of areas){
   assert.deepEqual(collect('area/'+g.id),[g.id,null])
   if(g.total!==undefined)assert.equal(g.total,g.all.length,'Preview count for '+g.name)
   if(g!==rootArea)assert((A[g.p]||rootArea).children.includes(g))
   save([g.id,g.name,g.n,g.p,g.all.map(c=>c.code)])
 }
 for(const c of rows){
   assert.equal(byId[c.code],c)
   assert.deepEqual(collect('stock/'+c.code),[c.g.id,c.code])
   assert.equal(matchAll(c.code).list[0],c)
   assert(c.g.all.includes(c)&&c.p.all.includes(c))
   if(c.g.children.length)assert(c.town&&c.town.p===c.g.id&&c.town.all.includes(c))
   save([c.code,c.name,c.group,c.ex,c.g.id,c.town?.id,c.reg,c.pinyin])
 }
 for(const [old,code] of Object.entries(PRIOR)){assert.equal(matchAll(old).list[0],byId[code]);assert(!byId[old])}
 for(const invalid of ['stock/__proto__','area/toString','area/999999','stock/999999','stock/600519?x=1','cn/0',''])assert.deepEqual(collect(invalid),['cn',null])
 for(const item of ['半导体','医药生物','汽车','白酒','稀土','银行','']){
   const subset=rows.filter(c=>!item||c.line.includes(item));d.groupByArea(subset,'hits')
   assert.equal(rootArea.hits.length,subset.length)
   assert.equal(P.reduce((total,g)=>total+g.hits.length,0),subset.length)
   save(P.map(g=>g.hits.length))
 }
 const cities=areas.filter(g=>g.name.endsWith('市')&&Number(g.id)<700000)
 assert(cities.length>600)
 for(const g of cities)assert(matchAll(g.name).geo.includes(g),g.name)
 for(const [q,code] of [['sh600519','600519'],['payh','000001'],['gzmt','600519'],['比亚迪','002594'],['300750.SZ','300750'],['430017','920017']]){
   assert.equal(matchAll(q).list[0].code,code,q)
 }
 function samples(){
   for(const q of queries){
     const r=matchAll(q);save([q,r.companyFirst,r.list.map(c=>c.code),r.geo.map(g=>g.id)])
   }
 }
 samples()
 const times=[]
 for(let k=0;k<4;k++)for(const q of queries) {
   const start=performance.now();matchAll(q);times.push(performance.now()-start)
 }
 assert.equal(urlCalls.length,0,'Search and navigation should need no extra city files')
 const results={base,stocks:rows.length,municipalNames:cities.length,areaRoutes:areas.length,oldCodes:Object.keys(PRIOR).length,localSearchSamples:times.length,localSearchP50:quantile(times,.50),localSearchP95:quantile(times,.95)}
 const menuTimes=[]
 for(let i=-3;i<18;i++){
   const t=performance.now(); const html=renderMenu(rootArea)
   if(i>=0)menuTimes.push(performance.now()-t)
   if(i===0)assert(html.includes('>'+rows.length+'</small>'))
 }
 for(const g of [rootArea,A['440000'],A['440300'],A['310000'],A['710000']]){
   const options=Array.from(renderMenu(g).matchAll(/data-filter="([^"]*)"[^>]*>[^<]*<small>([0-9]+)<\/small>/g))
   assert(options.length>=12)
   for(const [,k,n] of options)assert.equal(+n,g.all.filter(c=>!k||c.line.includes(k)).length)
   save(options.map(([,name,n])=>[name,n]))
 }
 results.industryMenuP50=quantile(menuTimes,.50)
 results.industryMenuP95=quantile(menuTimes,.95)
 if(process.env.CORE_ONLY!=='1'){
   await Promise.all([d.loadArea(A['440300']),d.loadArea(A['440300'])])
   assert.equal(urlCalls.length,2)
   assert(A['440300'].all.length>0);assert(byId['000001'].addr);assert(!byId['600519'].addr)
   await Promise.all([...P,...C].map(g=>d.loadArea(g)))
   assert(T.every(g=>g.ll));assert(cities.every(g=>g.d))
   await d.extraAliases();await d.extraWords()
   for(const c of rows){
     assert(c.org&&c.orgId&&c.board&&c.date&&c.addr&&c.info,c.code)
     save([c.code,c.org,c.orgId,c.board,c.addr,c.office,c.date,c.info])
   }
   for(const [q,code] of [['贵州茅台酒股份有限公司','600519'],['茅台镇','600519'],['平安银行股份有限公司','000001']])assert(matchAll(q).list.some(c=>c.code===code),q)
   assert(matchAll('renhuai').geo.some(g=>g.name==='仁怀市'))
   samples()
   assert.equal(urlCalls.length,new Set(urlCalls).size)
   results.dataRequests=urlCalls.length
 }
 results.snapshot=hash.digest('hex')
 console.log(JSON.stringify(results));return results.snapshot
}
(async()=>{
 if(process.argv.length<3)throw Error('Provide at least one checkout path')
 let prev=null
 for(const root of process.argv.slice(2)){
   const now=await run(root)
   if(prev)assert.equal(now,prev,'Changed route, stock, filter, or ordered query result')
   prev=now
 }
})().catch(e=>{console.error(e.stack);process.exitCode=1})
