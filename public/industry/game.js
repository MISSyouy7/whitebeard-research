import {loadIssue,clean,issueScore} from './editions.js?v=5';
(async () => {
"use strict";
const $=s=>document.querySelector(s), app=$('#app'), modal=$('#modal');
const paths={
share:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>',
book:'<path d="M12 6C9 3.8 5 4 2 5v14c3-1 7-1.2 10 1 3-2.2 7-2 10-1V5c-3-1-7-1.2-10 1Zm0 0v14"/>',
sound:'<path d="M11 4 6 9H3v6h3l5 5zM15 9q3 3 0 6M18 5q7 7 0 14"/>',
mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6m0-6-6 6"/>',
route:'<path d="M6 18h12a3 3 0 0 0 0-6H6a3 3 0 0 1 0-6h10"/><circle cx="19" cy="6" r="2.4"/><circle cx="4.5" cy="18" r="2.4" fill="currentColor"/>',
play:'<path d="M6 3.8q0-1 1.1-.4L21 11.5q.8.5 0 1L7 20.6q-1 .6-1-.4Z" fill="currentColor" stroke-width="1"/>',
lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
clock:'<circle cx="12" cy="12" r="9.2"/><path d="M12 6v6l4 2"/>',
check:'<path d="m5 12 4 4L19 6" stroke-width="2.7"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.3" stroke-width="2.2"/>',
save:'<path d="m9 12 2 2 4-4"/><path d="M7 18H6a5 5 0 0 1-1-10 7.5 7.5 0 0 1 14 1 4.5 4.5 0 0 1-1 9z"/>',
reset:'<path d="M3 5v5h5M4 9a8.5 8.5 0 1 1 0 7"/>',
cross:'<path d="m6 6 12 12M6 18 18 6"/>',
grid:'<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
calc:'<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 7h8m-8 4h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2M16 15v3m-8 0h.2m3.8 0h.2"/>',
pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0z"/><circle cx="12" cy="10" r="2.5"/>',
star:'<path d="m12 2 2.9 6.1L22 9l-5.1 5 1.2 7-6.1-3.3L5.8 21 7 14 2 9l7.1-.9z"/>',
medal:'<circle cx="12" cy="9" r="6.4"/><path d="m8 14-2 8 6-3 6 3-2-8m-6-5 1.4 1.5L14 7"/>',
external:'<path d="M16 12v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1h7"/><rect x="10" y="3" width="11" height="11" rx="1"/>',
bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
bars:'<path d="M4 21V10h4v11m2 0V3h4v18m2 0v-7h4v7M2 21h20"/>',
eye:'<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
down:'<path d="m6 9 6 6 6-6"/>'
};
function icon(id){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg>'}
document.querySelectorAll('[data-icon]').forEach(x=>x.innerHTML=icon(x.dataset.icon));
let initialBundle=null;
try { initialBundle=JSON.parse(document.querySelector('#industry-initial')?.textContent||'null'); } catch {}
async function fetchData(path) {
 if(path==='issues/latest.json'&&initialBundle&&Array.isArray(initialBundle.catalog))return initialBundle;
 const controller=new AbortController();
 const id=setTimeout(()=>controller.abort(),4500);
 try {
  const r=await fetch(path,{cache:path.endsWith('latest.json')?'no-cache':'default',signal:controller.signal});
  if(!r.ok) throw Error('Archive unavailable');
  return await r.json();
 }finally{clearTimeout(id)}
}
const {issue,items,i:currentIndex,notice}=await loadIssue(new URLSearchParams(location.search).get('date'),fetchData);
const editionLabel=i=>'第 '+String(i+1).padStart(3,'0')+' 期';
const issueName=editionLabel(currentIndex), issueDate=items[currentIndex].date.replaceAll('-','.');
const issueKey=day=>'lujian-'+day.replaceAll('-','')+'-v3';
document.title=items[currentIndex].title+' · 路见资本';
document.body.classList.toggle('newEdition',!!issue);
const chapter=issue?issue.chapters.map((c,i)=>({...c,exp:[30,40,50,30][i]})):[
 {name:'订单的诱惑',sub:'销量翻倍，利润呢？',place:'安徽 · 磁材工厂',role:'磁材厂董事长',skill:'订单与毛利',exp:30},
 {name:'涨价风暴',sub:'谁承担原料涨价？',place:'包头 · 稀土矿区',role:'磁材厂董事长',skill:'成本传导',exp:40},
 {name:'十亿收购案',sub:'三家公司，一笔资金',place:'上海 · 投资委员会',role:'产业投资人',skill:'尽职调查',exp:50},
 {name:'市场先生',sub:'踏空后，你会怎么做？',place:'收盘后 · 交易大厅',role:'产业投资人',skill:'证据与预期',exp:30}
];
const contracts=[
 {name:'维持现状',n:10,p:100,c:80},{name:'大幅扩产',n:20,p:82,c:74},{name:'适度扩张',n:15,p:90,c:75}
];
const takeovers=[
 ['甲 · 稀土矿山','自有矿山，开采成本稳定。售价随行就市，产量受配额限制。'],
 ['乙 · 磁材企业','订单增长 100%，原料全部外购。产品每季度才能调价。'],
 ['丙 · 机器人企业','销量增长 50%，价格战让产品售价下降了 15%。'],
 ['暂缓收购','保留资金，先核实这些利润能持续多久。']
];
const moves=[
 ['跟进涨幅最大的公司','价格已经反映了好消息，趁热参与。'],
 ['坚持原判断','所有估值假设原封不动，维持原计划。'],
 ['重新核查消息','逐条对照原来的假设，再决定是否改估值。'],
 ['先拿 10% 试仓','先参与行情，等新证据出现再复核。']
];
const news=[
 ['甲 · 稀土矿山','新采矿权正式获批，预计剩余可采年限从 4 年延长至 18 年。','盈利年限改变','重新估算可采储量、产量和开采成本。多出的 14 年不能等额折算成今天的现金。'],
 ['乙 · 磁材企业','传闻中的另一笔巨额订单，客户确认仍在送样，尚未正式签约。','订单尚未落地','原有订单增长和新增大单是两件事。下一条有用的信息是采购合同或实际交付。'],
 ['丙 · 机器人企业','新品演示全网走红，量产日期、单位成本和售价都还没公布。','商业化待验证','演示能说明技术进步。还需要量产良率、订单和回款，才能重估现金流。']
];
const due=[
 ['甲 · 稀土矿山','按原有采矿权，只剩 4 年可采年限，续期当时还没有获批。'],
 ['乙 · 磁材企业','最大客户贡献 80% 的收入，正在试用第二家供应商。'],
 ['丙 · 机器人企业','连续三年经营现金流为负，应收账款增长快于收入。']
];
const letters="ABCD", key=issueKey(items[currentIndex].date);
let saved=true, audioCtx, toastTimer;
function read(k){try{return localStorage.getItem(k)}catch{saved=false;return null}}
function write(k,v){try{localStorage.setItem(k,v)}catch{saved=false}}
let state={a:[],proof:null,seen:0,finished:false};
try {const x=JSON.parse(read(key));if(x&&Array.isArray(x.a)&&x.a.length<=4&&x.a.every((i,k)=>Number.isInteger(i)&&i>=0&&i<(issue?chapter[k].options.length:k<2?3:4))&&(x.proof===null||(x.a.length===4&&[0,1,2].includes(x.proof)))&&Number.isInteger(x.seen)&&x.seen>=0&&x.seen<=x.a.length&&(!x.finished||x.proof!==null))state=x}catch{}
const soundKey='lujian-industry-sound';
let volume=read(soundKey)!=='0';
let screen='home',selected=-1,stage=0;
const persist=()=>write(key,JSON.stringify(state));
// Initialise only from a gesture. A browser audio failure is not a mute preference.
function soundUnavailable(){
 if(!volume)return;
 volume=false;
 updateHeader();
 toast('当前环境暂不支持音效')
}
function beep(mode='tap'){
 if(!volume)return;
 try{
 if(!audioCtx||audioCtx.state==='closed')audioCtx=new (window.AudioContext||window.webkitAudioContext)();
 const c=audioCtx;
 if(c.state==='suspended'||c.state==='interrupted'){
  c.resume().catch(()=>{if(c===audioCtx)soundUnavailable()});
 }
 const tones=mode==='win'?[392,523,659,784]:mode==='end'?[392,494,587,784,988]:mode==='flip'?[392,523]:mode==='study'?[349,294]:[580];
 tones.forEach((hz,i)=>{let t=c.currentTime+.07*i,o=c.createOscillator(),v=c.createGain();o.type='triangle';o.frequency.value=hz;v.gain.setValueAtTime(.00001,t);v.gain.exponentialRampToValueAtTime(.09,t+.01);v.gain.exponentialRampToValueAtTime(.00001,t+.22);o.connect(v);v.connect(c.destination);o.start(t);o.stop(t+.24)})}catch{soundUnavailable()}
}
function toast(str){let el=$('#toast');clearTimeout(toastTimer);el.textContent=str;el.className='show';toastTimer=setTimeout(()=>el.className='',2400)}
function calc(i){let {n,p,c}=contracts[i];return {rev:n*p,profit:n*(p-c),later:n*(p-c-10),final:n*(p-c-2.5),lost:n*2.5,q1:n*(p-c-10)/4,q2:n*(p-c)/4}}
function fmt(n){return n.toLocaleString('zh-CN',{maximumFractionDigits:2})}
function grades(){if(issue)return issueScore(issue,state.a,null);return state.a.map((a,i)=>[[0,0,30],[0,40,0],[0,0,0,50],[0,0,30,0]][i][a])}
const xp=()=>grades().reduce((a,b)=>a+b,0)+(state.proof===(issue?.proof.answer??0)?10:0);
const level=()=>xp()>=100?2:1;
const role=()=>level()===2?'产业研究员':'见习研究员';
function meter(w){return '<div class="meter"><b style="width:'+w+'%"></b></div>'}
function updateHeader(){
 let s=$('#sound');s.disabled=false;s.innerHTML=icon(volume?'sound':'mute');s.title=volume?'关闭音效':'开启音效';s.setAttribute('aria-label',s.title);s.setAttribute('aria-pressed',String(volume));
 $('#player').innerHTML='<img alt="" src="avatar.svg"><div class="playerinfo"><div><span>'+role()+'</span><strong>Lv.'+level()+'</strong></div>'+meter(xp()%100)+'</div>';
}
function footer(){
 $('#foot').innerHTML='<span class="footnote">'+icon('info')+'投资者教育体验 · 模拟情节不构成投资建议</span><div class="row">'+(state.a.length?'<button class="linkbtn" data-act="reset">'+icon('reset')+'重新开始</button>':'')+'<span class="footnote">'+icon(saved?'save':'info')+(saved?(state.a.length?'进度已保存在本机':'本机自动保存'):'仅本次有效')+'</span></div>';
}
function paint(html,scroll=true){
 $('.siteExplore').hidden=screen!=='home'&&screen!=='report';
 updateHeader();app.innerHTML='<section>'+html+'</section>';footer();
 if(scroll){window.scrollTo(0,0);app.focus({preventScroll:true})}
}
function pack(){return state.a.length===4&&state.proof===null?3:state.a.length}
function segs(){return '<div class="steps" aria-hidden="true">'+chapter.map((c,i)=>'<i class="'+(i<pack()?'done':i===pack()&&screen!=='home'?'now':'')+'"></i>').join('')+'</div>'}
function route(){
 return '<div class="row routeHeader"><h2>'+icon('route')+'推演路线</h2><div class="mini"><span class="count">'+pack()+' / 4</span>'+segs()+'</div></div><div class="stages">'+chapter.map((c,i)=>{
 const locked=i>pack(),done=i<pack();
 return '<button data-act="chapter" data-i="'+i+'" class="stage '+(done?'unlocked':locked?(i===3?'terminal':''):'current')+'" aria-label="'+c.name+(locked?'，查看预告':done?'，回看本关':'，开始本关')+'">'+(window.matchMedia('(max-width: 780px)').matches?'':'<img src="stage'+i+'.webp" alt="" class="stagePic" loading="lazy" decoding="async">')+'<span class="stageTop"><span class="stageLabel">'+(i===3?'最终关':'第 0'+(i+1)+' 关')+'</span>'+(locked?icon('lock'):done?'<span class="checktag">'+icon('check')+'</span>':'<span class="pulse"></span>')+'</span><span><span class="stageTitle">'+c.name+'</span><span class="sFoot">'+c.sub+'</span></span></button>'}).join('')+'</div>';
}
function motes(){return '<div aria-hidden="true" class="motes">'+Array.from({length:window.matchMedia("(max-width: 780px)").matches?0:15},(_,i)=>'<b style="left:'+(50+(i*5.3)%13)+'%;top:'+(56+(i*11.6)%23)+'%;animation-delay:-'+(i*.652).toFixed(2)+'s"></b>').join('')+'</div>'}
function home(){
 screen='home';selected=-1;
 paint('<div class="hero"><div class="art">'+motes()+'</div><div class="heroCopy">'+
 '<div class="kicker"><span class="episode">'+issueName+'</span><em></em>'+issueDate+'</div>'+
 (issue ? '<h1>'+issue.title[0]+'<br><span>'+issue.title[1]+'</span></h1><p class="lead">'+issue.lead.join('<br>')+'</p>' : '<h1>机器人进厂，<br>谁赚走了<span>利润？</span></h1>'+
 '<p class="lead">人形机器人板块上涨 <b class="up">3.30%</b>，<br>磁材企业大地熊却下跌 <b class="down">3.55%</b>。</p>')+
 '<div class="heroActions"><button class="primary" data-act="start">'+icon(state.finished?'medal':'play')+(state.finished?'查看成绩单':state.a.length?'继续推演':'开始推演')+'</button><span class="mini">'+icon('clock')+'约 5 分钟</span></div></div></div>'+route());
}
function start(){
 if(state.finished){report();return}
 if(state.seen<state.a.length){stage=state.a.length-1;if(stage===3&&state.proof===null)investigate();else result();return}
 stage=state.a.length;if(stage===4){report();return}question()
}

function bar(head,n=stage){
 return '<div class="row trail"><button class="linkbtn" data-act="home">'+icon('grid')+'推演首页</button><div class="trailname"><span>'+issueName+'</span><i></i><b>'+head+'</b></div><div class="mini"><span class="count">'+(n===3?'最终关':'0'+(n+1)+' / 04')+'</span>'+segs()+'</div></div>';
}
function scene(c,story){
 return '<aside class="scene"><div class="place"><img src="stage'+stage+'.webp" alt=""><div class="sceneLegend"><span class="mini">'+icon('pin')+c.place+'</span><h1>'+c.name+'</h1></div></div><div class="story"><div class="row"><strong>'+c.role+'</strong><span class="tag">模拟情境</span></div>'+story+'</div></aside>';
}
function clueLine(k,v){return '<div class="row dataLine"><span>'+k+'</span><strong>'+v+'</strong></div>'}
function story(i=stage){
 if(issue)return '<p>'+chapter[i].story+'</p>'+ (i?'<div class="facts">'+clueLine('上一关选择',letters[state.a[i-1]]+' · '+chapter[i-1].options[state.a[i-1]][0])+'</div>':'');
 const idx=state.a[0], k=contracts[idx]||contracts[2], x=calc(idx??2);
 if(i===0)return '<p>宇树的机器人进了汽配厂。你经营的虚拟磁材厂，也迎来了一位机器人客户。</p><blockquote>“你肯降价，明年订单就翻倍。”</blockquote><p>三份合同只能签一份。产能充足，单位成本已考虑扩产后的变化。</p>';
 if(i===1)return '<p>你签了 <b class="aqua">'+letters[idx]+' 合同</b>。新年第一天，稀土涨价让每件成本立即增加 <b>10 元</b>，全年维持高位。</p><div class="facts">'+clueLine('全年交付',k.n+' 万件')+clueLine('单价 · 一季度 / 此后',k.p+' 元 / '+(k.p+10)+' 元')+clueLine('新单位成本',(k.c+10)+' 元')+clueLine('原计划毛利润',x.profit+' 万元')+'</div>';
 if(i===2)return '<p>你现在管理 <b class="aqua">10 亿元</b> 的收购资金。三家虚拟企业各报价 10 亿元，年净利润均为 1 亿元。你最多能收购一家。</p><blockquote>“预计未来一年稀土均价上涨 50%，矿山现有产量可以全部售出。”</blockquote><p>按这条模拟情报推演，目标是让整笔收购款通过未来经营现金流收回。</p>';
 return '<p>你上次的决定是<b class="aqua">'+['优先考虑甲公司','优先考虑乙公司','优先考虑丙公司','暂缓收购'][state.a[2]]+'</b>。方案还未执行，几天内，三家公司的股价全涨了。</p><div class="facts stock">'+clueLine('甲 · 稀土矿山','连续 3 个涨停')+clueLine('乙 · 磁材企业','+18.00%')+clueLine('丙 · 机器人企业','+25.00%')+'</div><p class="asideNote">模拟行情，不计入投资收益。</p>';
}
function pick(i,data,extra=''){
 return '<button role="radio" aria-checked="false" class="choice '+extra+'" data-act="pick" data-i="'+i+'"><span class="key">'+letters[i]+'</span>'+data+'<span class="radio"></span></button>'
}
function pickText(a,i){return pick(i,'<span class="optText"><b>'+a[0]+'</b><span>'+a[1]+'</span></span>')}
function chooseHTML(title,note,choices,action,label,hint){
 return '<div class="board"><div class="topnote"><span class="mini">'+icon(screen==='proof'?'eye':'bars')+label+'</span><span class="bonus">+'+(screen==='proof'?10:chapter[stage].exp)+' XP</span></div><h2 id="decision">'+title+'</h2><p class="task">'+note+'</p><div class="choices" role="radiogroup" aria-labelledby="decision">'+choices+'</div><div class="confirm"><div class="row">'+(hint?'<button class="calcbtn" data-act="hint">'+icon('bulb')+'查看提示</button>':'<span></span>')+'<span class="hintKeys">可按字母键选择，回车确认</span></div><button id="send" class="primary" data-act="submit" disabled>'+action+'</button></div></div>'
}
function question(){
 selected=-1;screen='question';
 let box;
 if(issue){
  const c=chapter[stage];
  box=chooseHTML(c.question,'根据本关模拟条件，选择最符合目标的一项。',c.options.map(pickText).join(''),'提交决策',c.skill,true);
 }else if(stage===0){
 const choices='<div class="colnames"><span>合同</span><span>年销量</span><span>单价</span><span>单位成本</span></div>'+contracts.map((c,i)=>pick(i,'<span class="matrix"><b>'+c.name+'</b><span>'+c.n+' 万件</span><span>'+c.p+' 元</span><span>'+c.c+' 元</span></span>','contract')).join('');
 box=chooseHTML('你会签下哪份合同？','目标是让全年的毛利润最高。',choices,'确认签约','经营决策',true)
 }else if(stage===1){
 const x=calc(state.a[0]),choices=[x.profit,x.final,x.later].map((a,i)=>pick(i,'<span class="amount">'+fmt(a)+' <small>万元</small></span>')).join('');
 box=chooseHTML('今年还能赚多少毛利润？','每季度交付量相同。客户同意从第二季度起每件多付 10 元，第一季度不补差价。',choices,'提交测算','利润测算',true)
 }else if(stage===2){
 box=chooseHTML('现在就敲定收购吗？','用手头的信息做决定。报价一致，你也可以保留现金。',takeovers.map(pickText).join(''),'提交决策','资本配置',true)
 }else{
 box=chooseHTML('错过了上涨，你会怎么做？','合伙人催你赶紧行动。你要决定，是否有必要修改原来的判断。',moves.map(pickText).join(''),'确认行动','压力测试',true)
 }
 paint(bar(chapter[stage].name)+'<div class="playarea">'+scene(chapter[stage],story())+box+'</div>')
}
function select(i){
 let list=document.querySelectorAll('.choice');if(!list[i]||!['question','proof'].includes(screen))return;
 selected=i;for(let b of list)b.setAttribute('aria-checked',Number(b.dataset.i)===i?'true':'false');
 $('#send').disabled=false;
 $('#send').innerHTML=(screen==='proof'?'确认研判':issue?'提交决策':stage===0?'签下 '+letters[i]+' 合同':stage===1?'提交测算':stage===2?'提交决策':'确认行动');
 beep()
}
function submit(){
 if(selected<0)return;
 if(screen==='proof'){
  state.proof=selected;persist();beep(selected===(issue?.proof.answer??0)?'win':'study');result()
 }else if(screen==='question'&&state.a.length===stage){
  state.a.push(selected);persist();beep(grades()[stage]?'win':'study');
  if(stage===3)investigate();else result();
 }
}
function investigate(){
 stage=3;screen='proof';selected=-1;
 if(issue){
  const q=issue.proof;
  const left='<p>'+q.story+'</p>'+reason('你刚才的选择',chapter[3].options[state.a[3]][0]);
  const right=chooseHTML(q.question,'依据新增材料判断。',q.options.map(pickText).join(''),'确认研判','加试 · 核验证据',false);
  paint(bar('新证据')+'<div class="playarea">'+scene(chapter[3],left)+right+'</div>');return
 }
 let follow=['你准备追涨。下单前，先打开三份刚收到的材料。','你打算维持判断。新文件已经送到，哪些旧假设失效了？','你选择了重新核查。调查团队带回了三份最新材料。','你打算小仓试错。下单前，先核对三份新材料。'][state.a[3]];
 let left='<p>'+follow+'</p><div class="callout"><b>原有判断</b><p>甲的矿只够再采 4 年。乙依赖大客户，丙的经营现金流连续三年为负。</p></div>';
 let next=chooseHTML('哪条消息改变了盈利年限？','选出足以直接修改现金流预测年限的一份新材料。',news.map((n,i)=>pickText([n[0],n[1]],i)).join(''),'确认研判','加试 · 核验证据',false);
 paint(bar('新证据')+'<div class="playarea">'+scene(chapter[stage],left)+next+'</div>')
}
function graphRow(label,val,max,focus,unit=' 万'){
 return '<div class="barRow '+(focus?'active':'')+'"><span>'+label+'</span><i><b style="width:'+Math.max(0,Math.min(100,val/max*100))+'%"></b></i><strong>'+fmt(val)+unit+'</strong></div>'
}
function reason(t,body){return '<div class="callout"><b>'+t+'</b><p>'+body+'</p></div>'}
function facts(list,a){
 return '<div class="evidences">'+list.map((r,i)=>'<article class="evidence '+(a===i?'focus':'')+'"><b>'+r[0]+'</b><span>'+r[1]+'</span></article>').join('')+'</div>'
}
function review(i){
 let a=state.a[i],idx=state.a[0],x=issue?null:calc(idx),k=contracts[idx],ok=grades()[i]>0;
 if(issue){
  const q=chapter[i],p=issue.proof;
  const selected=q.options[a], answer=q.options[q.answer];
  let body=reason('复盘依据 · '+letters[q.answer]+' '+answer[0],q.explain);
  if(i===3)body+='<div class="evidences"><article class="evidence"><b>核验题 · '+p.question+'</b><span>你选了 '+letters[state.proof]+' · '+p.options[state.proof][0]+'</span></article></div>'+reason('证据判断 · '+letters[p.answer]+' '+p.options[p.answer][0],p.explain);
  return {title:ok?'判断有据 · '+q.skill:'再看一遍 · '+q.skill,label:letters[a]+' · '+selected[0],body,points:issueScore(issue,state.a,state.proof)[i]};
 }
 let r={};
 if(i===0){
  r.title=ok?'签得好，毛利润最高。':'还差 '+fmt(225-x.profit)+' 万元，就能拿到最高毛利。';
  r.label='签约 '+letters[a]+' · '+contracts[a].name;
  r.body='<div class="twins"><div>营业收入<b>'+fmt(x.rev)+' <small>万元</small></b></div><div>年度毛利润<b class="aqua">'+fmt(x.profit)+' <small>万元</small></b></div></div>'+
   '<div class="chart">'+contracts.map((v,j)=>graphRow(letters[j]+' 合同',calc(j).profit,225,j===a)).join('')+'</div>'+
   '<p class="formula">'+fmt(k.n)+' 万件 ×（'+k.p+' − '+k.c+'）元 = '+fmt(x.profit)+' 万元</p>'+
   reason('为什么订单最多的 B 反而垫底？','和 A 相比，B 的销量翻倍，每件毛利却从 20 元降到 8 元。C 每件赚 15 元，卖出 15 万件，合计 225 万元。');
 }else if(i===1){
  r.title=ok?'算对了，晚一季也有代价。':'实际毛利润是 '+fmt(x.final)+' 万元。';
  r.label=letters[a]+' · 你的测算 '+fmt([x.profit,x.final,x.later][a])+' 万元';
  r.body='<div class="twins"><div>实际毛利润<b>'+fmt(x.final)+' <small>万元</small></b></div><div>较原计划少赚<b class="gold">'+fmt(x.lost)+' <small>万元</small></b></div></div>'+
   '<div class="facts">'+clueLine('每季度销量',fmt(k.n/4)+' 万件')+clueLine('第一季度毛利润',fmt(x.q1)+' 万元')+clueLine('第二至四季度合计',fmt(3*x.q2)+' 万元')+'</div>'+
   '<p class="formula">'+fmt(x.profit)+' 万 − '+fmt(k.n/4)+' 万件 × 10 元 = '+fmt(x.final)+' 万元</p>'+
   reason('成本传导有时差','第一季度每件少赚 10 元。'+(x.q1<0?'这让你的 B 合同在第一季度出现了毛亏损。':'')+'第二季度才恢复原来的单位毛利。涨了多少、多久能转嫁给客户，都影响全年利润。');
 }else if(i===2){
  r.title=ok?'你保留了 10 亿元的选择权。':'你的收购提案需要再审。';
  r.label=letters[a]+' · '+takeovers[a][0];
  r.body='<p class="task">以下是做决定之后才拿到的尽调材料。</p>'+facts(due,a)+
    reason('相同市盈率，利润能持续多久？',['甲直接受益于涨价，但一年涨价并不能说明剩余四年足以收回投入。','乙的订单可观。原料调价时差和客户集中度都会影响利润，先看合同再估值。','丙的销量增加了。还要核实降价后的利润，以及卖出去的钱何时收回来。','你在证据不足时保留了现金。本局按收购前核实回款能力计分，并不意味着等待总是更好。'][a]+' 收购前还需要估算每年能留下的现金和持续年限。');
 }else{
  r.title=state.proof===0?'采矿权改变了估值假设。':'先重算甲公司的现金流。';
  r.label=letters[a]+' · '+moves[a][0]+'　/　证据 '+letters[state.proof];
  r.body='<p class="task">'+['追逐涨幅没有核实价格背后的新信息。','拒绝更新假设，可能会忽略改变公司价值的消息。','主动核查让你有机会纠正原来的估计。','小额试仓能控制金额，无法代替证据核查。'][a]+'</p>'+facts(news.map((n,j)=>[n[0]+' · '+n[2],n[3]]),0)+
  '<div class="rubric"><span>决策复核 <b>+'+grades()[3]+' XP</b></span><span>证据判断 <b>+'+(state.proof===(issue?.proof.answer??0)?10:0)+' XP</b></span></div>'
 }
 r.points=grades()[i]+(i===3&&state.proof===(issue?.proof.answer??0)?10:0);return r;
}
function result(){
 screen='result';selected=-1;
 let r=review(stage),c=chapter[stage];
 paint(bar(c.name)+'<div class="playarea">'+scene(c,story())+'<div class="board feedback"><div class="topnote"><span class="mini">'+icon('medal')+'本关复盘</span><span class="bonus">+'+r.points+' XP</span></div><h2>'+r.title+'</h2><div class="chosen">'+r.label+'</div>'+r.body+'<div class="confirm"><button class="primary" data-act="next">'+(stage===3?'领取推演成绩单':'进入'+(stage===2?'最终关':'下一关')+' · '+chapter[stage+1].name)+'</button></div></div></div>')
}
function next(){
 if(screen!=='result')return;
 state.seen=stage+1;persist();beep(stage===3?'end':'flip');
 if(stage===3)report();else {stage++;question()}
}


function report(){
 state.finished=true;state.seen=4;persist();screen='report';selected=-1;
 const x=issue?null:calc(state.a[0]),ps=grades();ps[3]+=Number(state.proof===(issue?.proof.answer??0))*10;
 let title=xp()===160?'证据猎手':xp()>=100?'产业观察家':xp()>=50?'审慎探索者':'产业探路者';
 let transcript=chapter.map((c,i)=>'<button class="record" data-act="chapter" data-i="'+i+'"><img alt="" src="stage'+i+'.webp"><span><b>'+c.skill+'</b><small>选择 '+letters[state.a[i]]+(i===3?' · 核验 '+letters[state.proof]:'')+'</small></span><strong>'+ps[i]+' / '+(c.exp+(i===3?10:0))+'</strong>'+icon('book')+'</button>').join('');
 paint('<div class="row summaryHead"><button class="linkbtn" data-act="home">'+icon('grid')+'推演首页</button><span class="kicker">'+issueName+' · '+issueDate+'</span></div>'+
 '<div class="summary"><div class="prize"><img src="stage3.webp" alt="收藏卡片，眼睛发出红光的机械熊"><div class="prizecopy"><div class="tally">'+icon('medal')+'解锁收藏 · '+(issue?'机甲熊 '+issueName:'磁材机甲熊')+'</div><h1>'+title+'</h1><div class="xp"><b>'+xp()+'</b> / 160 XP</div>'+meter(xp()/1.6)+'<p>本局等级 Lv.'+level()+'　·　'+role()+'</p></div></div>'+
 '<div class="board transcript"><div class="topnote"><h2>个人推演成绩单</h2><span class="tag">已完成 4 / 4 关</span></div><p class="task">'+(issue?issue.lead.join(' '):'你签下了 '+letters[state.a[0]]+' 合同。第一季度的调价时差让你少赚了 '+fmt(x.lost)+' 万元，全年毛利润为 <b class="aqua">'+fmt(x.final)+' 万元</b>。')+'</p>'+transcript+'<p class="asideNote">点选各关回看推演。分数只反映本局决策，不代表真实投资能力。</p></div></div>'+
 '<div class="conclusion"><div><h2>'+(issue?'回到盘面 · '+issue.title.join('')+'</h2><p>'+issue.takeaway:'回到盘面，大地熊为什么逆势下跌？</h2><p>仅凭当天的涨跌和批量供货信息，无法锁定跌因。模拟里的涨价、合同和收购并未被证实发生在大地熊身上。下一步可以查机器人相关业务占比、原料调价周期和市场原有预期。')+'</p></div><div class="endBtns"><button class="primary" data-act="archive">'+icon('book')+'核对盘面</button><button class="smallbtn" data-act="reset">'+icon('reset')+'换个选择再玩</button></div></div>');
}
function show(title,html,tag=''){
 $('#sheet').innerHTML='<div class="pophead"><h2 id="modtitle">'+title+'</h2><button data-act="close" aria-label="关闭">'+icon('cross')+'</button></div><div class="popbody '+tag+'">'+html+'</div>';
 if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function close(){if(modal.open)modal.close()}
function issueLink(){
 // Keep a shared challenge on the same edition even after the daily update.
 const url=new URL('./',location.href);
 url.searchParams.set('date',items[currentIndex].date);
 return url.href;
}
function sharePanel(){
 const nativeButton=typeof navigator.share==='function'
  ? '<button class="smallbtn" data-act="send">'+icon('share')+'系统分享</button>' : '';
 show('分享本期推演','<img class="shareCover" src="share.jpg" width="1200" height="630" alt="路见资本 · 每日产业推演">'+
  '<h3>'+issueName+' · '+clean(items[currentIndex].title)+'</h3>'+
  '<p>邀请朋友挑战同一期。链接不会带上你的选择和分数。</p>'+
  '<textarea rows="2" class="shareUrl" aria-label="本期链接" readonly></textarea>'+
  '<div class="siteActions"><button class="enterSite" data-act="copy">复制本期链接</button>'+nativeButton+'</div>'+
  '<p id="shareStatus" role="status"></p><a href="../">去路见资本官网首页 ↗</a>','sharePanel');
 const field=$('.shareUrl');
 field.value=issueLink();
 field.addEventListener('click',()=>field.select());
}
async function shareIssue(native){
 const field=$('.shareUrl'),status=$('#shareStatus');
 try {
  if(native){
   await navigator.share({title:document.title,text:'路见资本 · 每日产业推演 '+issueName+'｜'+items[currentIndex].title,url:field.value});
  }else{
   await navigator.clipboard.writeText(field.value);
   status.textContent='链接已复制，发给朋友一起挑战吧。';
  }
 }catch(error){
  if(error.name==='AbortError'||!field.isConnected)return;
  field.focus();field.select();
  status.textContent='请长按或选中上方链接，手动复制。';
 }
}
function library(){
 const links=items.map((item,i)=>{
  let savedState;
  try{savedState=JSON.parse(read(issueKey(item.date)))}catch{}
  const progress=savedState?.finished?'已完成':savedState?.a?.length?'进行中':'未开始';
  return '<a href="?date='+item.date+'" class="editionRow" '+(i===currentIndex?'aria-current="page"':'')+'><span><small>'+editionLabel(i)+' · '+item.date+(i===currentIndex?' · 正在浏览':'')+'</small><b>'+clean(item.title)+'</b></span><span class="tag">'+progress+'</span></a>'
 }).reverse().join('');
 show('全部期刊','<p>交易日收盘后更新。休市或数据不足时保留最近一期，各期进度独立保存。</p>'+links)
}
function archive(){
 if(issue){
  const table=issue.quotes.map(([name,v])=>clueLine(name,'<span class="'+(v>0?'up':v<0?'down':'')+'">'+(v>0?'+':'')+v.toFixed(2)+'%</span>')).join('');
  const src=issue.sources.map(([name,url])=>'<a target="_blank" rel="noopener noreferrer" class="source" href="'+url+'">'+name+icon('external')+'</a>').join('');
  show('盘面档案','<div class="kicker"><span class="episode">真实收盘</span>'+issueDate+'</div><h3>'+issue.title.join('')+'</h3><div class="facts market">'+table+'</div><p>'+issue.context+'</p>'+reason('事实边界','关卡中的经营数字、公司和事件均为教学模拟，不能用作真实股价波动的归因。')+'<h3>查看来源</h3>'+src);return
 }
 let market=[['上证指数','+0.14%'],['创业板指','+0.48%'],['人形机器人概念','+3.30%'],['恒工精密','+20.00%'],['斯菱智驱','+20.00%'],['翔楼新材','+20.00%'],['大地熊','−3.55%']];
 const sources=[
 ['证券时报 · 人形机器人概念收盘数据','https://www.stcn.com/article/detail/4394627.html'],
 ['新华财经 · 12 月 24 日收评','https://www.cnfin.com/yw-lb/detail/20261224/4513381_1.html'],
 ['证券时报 · 宇树机器人汽配产线实践','https://www.stcn.com/article/detail/4393596.html'],
 ['大地熊 · 投资者关系活动记录表（2026-005）','https://money.finance.sina.com.cn/corp/view/vCB_AllBulletinDetail.php?id=12710927&stockid=688077']
 ];
 show('盘面档案','<div class="kicker"><span class="episode">真实收盘</span>'+issueDate+'</div><h3>同一概念，走势分化</h3><p>按证券时报·数据宝的统计口径，人形机器人概念当日有 449 只个股上涨。</p><div class="facts market">'+market.map(([a,b])=>clueLine(a,'<span class="'+(b[0]==='+'?'up':'down')+'">'+b+'</span>')).join('')+'</div><h3>已披露的信息</h3><p>12 月 23 日，宇树科技公布 G1-D 双臂机器人在一家汽车内饰零部件工厂承担多种工件的上下料。</p><p>大地熊在 11 月的调研记录中提到，其高性能稀土永磁材料可用于人形机器人电机，相关产品处于批量供货阶段。</p>'+reason('事实边界','两项披露不能证明大地熊直接向宇树供货，也无法解释当日股价变化。游戏中的合同、议价、收购和后续行情均为虚构。')+'<h3>查看来源</h3>'+sources.map(([name,url])=>'<a target="_blank" rel="noreferrer noopener" class="source" href="'+url+'">'+name+icon('external')+'</a>').join(''));
}
function chapterModal(i){
 if(i>pack()){
  show('关卡预告','<img alt="" class="banner" src="stage'+i+'.webp"><h3>'+chapter[i].name+'</h3><p>'+(issue?chapter[i].sub:['','稀土价格突然上涨，你的客户愿意补差价。等到结账时，公司还会少赚吗？','三家公司市盈率相同。坐上投资委员会的席位，分配你的十亿元资金。','三家公司同时上涨，合伙人催你出手。你准备相信价格，还是再查一次证据？'][i])+'</p><p class="asideNote">完成前面的关卡后解锁。</p><button class="primary" data-act="start">'+(state.a.length?'继续当前推演':'从第一关开始')+'</button>');
 }else if(i===pack()){if(i===state.a.length){state.seen=i;persist();stage=i;question()}else start()}else{
 let r=review(i);show(chapter[i].name+' · 复盘','<div class="row"><span class="mini">'+r.label+'</span><span class="bonus">+'+r.points+' XP</span></div><h3>'+r.title+'</h3>'+r.body+'<button class="primary" data-act="close">完成回看</button>','review')
 }
}
function profile(){
 show('研究员档案','<div class="playercard"><img alt="" src="avatar.svg"><div><b>'+role()+' · Lv.'+level()+'</b><div>累计 '+xp()+' XP　·　完成 '+pack()+' / 4 关</div></div></div>'+meter(xp()%100)+'<p>累计 100 XP 晋升为产业研究员。积分和选择仅在当前浏览器保存，重新推演会清空本局进度。</p><div class="facts">'+chapter.map((c,i)=>clueLine(c.name,i<state.a.length?'+'+(grades()[i]+(i===3&&state.proof===(issue?.proof.answer??0)?10:0))+' XP':'待挑战')).join('')+'</div><details><summary>本期计分方式</summary><p>四关按本期模拟条件分别计 30、40、50、30 XP，最后的证据核验另计 10 XP。答错可以继续，市场涨跌不计分。</p></details>'+(state.finished?'<button class="primary" data-act="start">查看成绩单</button>':''))
}
function handle(action,i){
 if(!['start','pick','submit','next','sound'].includes(action))beep();
 switch(action){
 case 'start':close();beep('flip');start();break;
 case 'home':close();home();break;
 case 'library':library();break;
 case 'share':sharePanel();break;
 case 'copy':void shareIssue(false);break;
 case 'send':void shareIssue(true);break;
 case 'archive':archive();break;
 case 'chapter':chapterModal(i);break;
 case 'profile':profile();break;
 case 'close':close();break;
 case 'pick':select(i);break;
 case 'submit':submit();break;
 case 'next':next();break;
 case 'hint':show('推演提示','<p>'+(issue?chapter[stage].hint:['先算每件产品赚多少钱，再乘以交付数量。<br><br>毛利润 =（单价 − 单位成本）× 销量','先算没有提价的季度少赚多少。每季度交付量等于年销量的四分之一，全年变动只发生在第一季度。','把自己当成要收回 10 亿现金的买家。一年的利润已知，你还缺少哪些有关未来回款的资料？','先说出原来做决定所依据的事实，再想想需要什么新信息才能把它推翻。'][stage])+'</p><button class="primary" data-act="close">继续决策</button>');break;
 case 'sound':
  volume=!volume;
  write(soundKey,volume?'1':'0');
  updateHeader();
  toast(volume?'音效已开启':'音效已关闭');
  if(volume)beep('flip');
  else if(audioCtx){
   const old=audioCtx;
   audioCtx=undefined;
   old.close?.()?.catch(()=>{});
  }
  break;
 case 'reset':show('重新推演本期？','<p>本局的选择、积分和成绩单会被清空。你可以重新签下另一份合同，看看结果有什么不同。</p><div class="resetBtns"><button class="smallbtn" data-act="close">保留进度</button><button class="primary" data-act="again">重新开始</button></div>');break;
 case 'again':close();state={a:[],proof:null,seen:0,finished:false};persist();start();break;
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('button[data-act]');if(!b||b.disabled)return;handle(b.dataset.act,+b.dataset.i)});
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}});
document.addEventListener('keydown',e=>{
 if(modal.open||e.metaKey||e.altKey||e.ctrlKey||e.repeat)return;
 if(screen==='proof'||screen==='question'){
  let n=document.querySelectorAll('.choice').length,l=letters.indexOf(e.key.toUpperCase());
  if(l<0&&/^[1-4]$/.test(e.key))l=Number(e.key)-1;
  if(['ArrowDown','ArrowRight','ArrowUp','ArrowLeft'].includes(e.key)&&document.activeElement.closest('.choices'))l=(selected+(e.key==='ArrowDown'||e.key==='ArrowRight'?1:-1)+n)%n;
  if(l>=0&&l<n){e.preventDefault();select(l);document.querySelectorAll('.choice')[l].focus();return}
  if(e.key==='Enter'&&selected>=0&&(document.activeElement.closest('.choice')||document.activeElement===app)){e.preventDefault();submit();return}
 }
 if(e.key==='Escape'&&screen!=='home')home()
});
home();
if(notice)toast(notice);
})();
