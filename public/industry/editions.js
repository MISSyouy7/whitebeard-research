// Editorial entries are data. No markup, instructions, scripts or unsourced prices.
export const first = {date:'2026-12-24', title:'机器人进厂，谁赚走了利润？'};
export const isDay = v => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10)===v;
export const chinaDay = (date = new Date()) => new Date(+date + 8*3600000).toISOString().slice(0,10);
const list=(v,n,max=n)=>Array.isArray(v)&&v.length>=n&&v.length<=max;
const text=(v,max=260)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[<>\u0000-\u001f]/u.test(v);
const tuple=(v,n,max)=>list(v,n)&&v.every(s=>text(s,max));
const validSource=s=>{
 if(!list(s,2)||!text(s[0],70)||!text(s[1],500))return false;
 try{const u=new URL(s[1]);return u.protocol==='https:'&&u.hostname.includes('.')&&!u.username&&!u.password&&!u.port}
 catch{return false}
};
function validQuestion(q){
 return q && text(q.question,55)&&text(q.story,240)&&text(q.explain,240)
   &&list(q.options,3,4)&&q.options.every(v=>tuple(v,2,78))
   &&new Set(q.options.map(v=>v[0])).size===q.options.length
   &&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length
}
export function validIssue(x,day,now=new Date()){
 if (!isDay(day)||day<=first.date||day>chinaDay(now)||x?.date!==day||x.version!==1)return false;
 const close=Date.parse(day+'T15:00:00+08:00');
 if (Number.isNaN(close)||close>+now||[0,6].includes(new Date(close).getUTCDay()))return false;
 return tuple(x.title,2,10)&&tuple(x.lead,2,22)&&text(x.context,320)&&text(x.takeaway,240)
   &&list(x.quotes,2,10)&&x.quotes.every(q=>list(q,2)&&text(q[0],22)&&Number.isFinite(q[1])&&q[1]>=-100)
   &&new Set(x.quotes.map(q=>q[0])).size===x.quotes.length
   &&list(x.sources,2,8)&&x.sources.every(validSource)&&new Set(x.sources.map(s=>s[1])).size>=2
   &&list(x.chapters,4)&&x.chapters.every(c=>validQuestion(c)&&text(c.name,8)&&text(c.skill,9)
      &&text(c.place,18)&&text(c.role,15)&&text(c.sub,16)&&text(c.hint,100))
   &&validQuestion(x.proof)&&x.proof.options.length===3
   &&new Set([...x.chapters,x.proof].map(q=>q.question)).size===5;
}
export const clean=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const cleanValues=x=>typeof x==='string'?clean(x):Array.isArray(x)?x.map(cleanValues):
 x&&typeof x==='object'?Object.fromEntries(Object.entries(x).map(([k,v])=>[k,cleanValues(v)])):x;
export function issueScore(x,answers,proof){
 return answers.map((v,i)=>(x.chapters[i].answer===v?[30,40,50,30][i]:0)+(i===3&&proof===x.proof.answer?10:0));
}
export async function loadIssue(requested,fetchData,now=new Date()){
 let items=[first],notice='',bundle=null;
 try {
  // One same-origin request includes the catalog and most recent issue.
  // Older builds or unavailable bundles still use the original archive.
  let all;
  try {
   const candidate=await fetchData('issues/latest.json');
   if(!Array.isArray(candidate?.catalog))throw Error('bad bundle');
   bundle=candidate;all=candidate.catalog;
  }catch{all=await fetchData('issues/catalog.json');}
  if(!Array.isArray(all))throw Error('bad catalog');
  const days=new Set();
  const other=all.filter(e=>{
   if(!isDay(e?.date)||e.date<=first.date||e.date>chinaDay(now)||!text(e.title,24)||days.has(e.date))return false;
   days.add(e.date);return true;
  });
  items.push(...other.sort((a,b)=>a.date.localeCompare(b.date)));
 }catch{notice='期刊目录暂不可用，已打开第 001 期。'}
 const target=items.findIndex(x=>x.date===requested);
 if(requested&&target<0)notice='所选期刊暂不可用，已打开最近可用的一期。';
 let i=target>=0?target:items.length-1,attempts=0;
 while(i>0&&attempts++<3){
  try{
   const raw=bundle?.issue?.date===items[i].date ? bundle.issue : await fetchData('issues/'+items[i].date+'.json');
   if(!validIssue(raw,items[i].date,now)||raw.title.join('')!==items[i].title)throw Error('mismatch');
   return {issue:cleanValues(raw),items,i,notice};
  }catch{i--;notice='所选期刊暂不可用，已回到之前的期刊。'}
 }
 return {issue:null,items,i:0,notice};
}

