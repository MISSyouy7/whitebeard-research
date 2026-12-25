import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {first,validIssue,loadIssue,issueScore,cleanValues} from '../public/industry/editions.js';

const d='2026-12-25', after=new Date(d+'T07:30:00Z');
function fixture(date=d){
 const q=i=>({story:'教学模拟',question:'第'+i+'题',name:'测试',sub:'检查',skill:'核对',role:'玩家',place:'演练',hint:'复算',options:[['甲','a'],['乙','b'],['丙','c']],answer:i%3,explain:'示例解析'});
 return {version:1,date,title:['测试','标题'],lead:['测试','开场'],context:'内部测例',quotes:[['甲',2],['乙',-1]],sources:[['示例一','https://example.org/a'],['示例二','https://example.com/b']],takeaway:'样例',chapters:[0,1,2,3].map(q),proof:q(4)};
}
test('Reject future sessions, weekend relabels, invalid quotes, sources and answer keys',()=>{
 const x=fixture();assert.ok(validIssue(x,d,after));
 assert.ok(!validIssue(x,d,new Date(d+'T06:59:00Z')));
 assert.ok(!validIssue(fixture('2026-12-26'),'2026-12-26',new Date('2026-12-28T08:00:00Z')));
 assert.ok(!validIssue(x,first.date,after));
 for(const alter of [q=>q.quotes[0][1]='1.2%',q=>q.sources[0][1]='javascript:void(0)',q=>q.chapters[1].answer=3,q=>q.proof.story='<script>',q=>q.chapters.pop(),q=>q.proof=q.chapters[0]]){
   const a=fixture();alter(a);assert.ok(!validIssue(a,d,after));
 }
 assert.equal(cleanValues({t:'a"&b'}).t,'a&quot;&amp;b');
});
test('Catalog chooses the latest valid issue, allows replay and fails back to 001',async()=>{
 const x=fixture();const fetchData=async p=>p.endsWith('catalog.json')?[first,{date:d,title:x.title.join('')}]:x;
 assert.equal((await loadIssue(null,fetchData,after)).issue.date,d);
 assert.equal((await loadIssue(first.date,fetchData,after)).i,0);
 assert.equal((await loadIssue(null,async()=>{throw Error('offline')},after)).i,0);
 x.proof.answer=17;
 assert.equal((await loadIssue(null,fetchData,after)).i,0);
});
test('Four choices and one independent evidence question are graded by edition',()=>{
 assert.deepEqual(issueScore(fixture(),[0,1,2,0],1),[30,40,50,40]);
 assert.deepEqual(issueScore(fixture(),[1,1,0,1],1),[0,40,0,10]);
});
test('Published daily data is structurally valid',()=>{
 for (const f of readdirSync('content/industry-lab').filter(x=>x.endsWith('.json'))) {
  assert.ok(validIssue(JSON.parse(readFileSync('content/industry-lab/'+f,'utf8')),f.slice(0,-5)),f);
 }
});


test('Latest issue bundle loads with one request and keeps archive links',async()=>{
 const x=fixture();let paths=[];
 const fetchData=async p=>{paths.push(p);if(p==='issues/latest.json')return {catalog:[first,{date:d,title:x.title.join('')}],issue:x};throw Error('unexpected request');};
 assert.equal((await loadIssue(null,fetchData,after)).issue.date,d);assert.deepEqual(paths,['issues/latest.json']);
 paths=[];assert.equal((await loadIssue(first.date,fetchData,after)).i,0);assert.deepEqual(paths,['issues/latest.json']);
});
