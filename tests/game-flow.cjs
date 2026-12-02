// 계책록 게임(dist/game) 흐름 테스트: 다섯 전투(관도→적벽→번성→이릉→오장원)를 시간순으로 프롤로그부터 보고서까지 플레이하고, 잠금·전체 초기화와 지난 회귀들을 확인한다.
// 스크립트는 <script src>와 document.write로 불러오므로, 가짜 주소(https://game.test/game/)의 요청을 GAME_DIR 파일로 돌려준다.
// GAME_DIR: 기본 dist/game. 회귀 확인용으로 고친 사본을 가리킬 때만 바꾼다.
const {JSDOM,VirtualConsole,requestInterceptor}=require(process.env.SAMGUKJI_JSDOM_PATH||'jsdom');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const DIR=path.resolve(process.env.GAME_DIR||'dist/game');
const errors=[];
// 게임 폴더 밖(웹 글꼴 CSS 등)은 빈 응답으로 막아 네트워크 없이 돈다. 그림은 jsdom이 내려받지 않는다.
const serve=requestInterceptor(req=>{const u=new URL(req.url),f=u.origin==='https://game.test'&&u.pathname.startsWith('/game/')&&path.join(DIR,decodeURIComponent(u.pathname.slice(6)));
 if(f&&fs.existsSync(f))return new Response(fs.readFileSync(f),{headers:{'Content-Type':f.endsWith('.js')?'application/javascript':'text/plain'}});
 return new Response('',{headers:{'Content-Type':'text/css'}})});
// 화면 하나 열기. store: 미리 넣어 둘 localStorage. matchMedia가 늘 true라 '움직임 줄이기'로 돈다: 글자 타자 효과와 연출 지연(setTimeout)이 0이 된다.
function open(query,store={}){
 const vc=new VirtualConsole();vc.on('jsdomError',e=>errors.push(`[${query}] ${e.message}`));
 const dom=new JSDOM(fs.readFileSync(path.join(DIR,'index.html'),'utf8'),{url:'https://game.test/game/index.html'+query,runScripts:'dangerously',resources:{interceptors:[serve]},pretendToBeVisual:true,virtualConsole:vc,
  beforeParse(w){w.matchMedia=()=>({matches:true});w.scrollTo=()=>{};w.HTMLCanvasElement.prototype.getContext=()=>null;w.Element.prototype.scrollIntoView=()=>{};for(const [k,v] of Object.entries(store))w.localStorage.setItem(k,v)}});
 return new Promise(r=>dom.window.addEventListener('load',()=>{const w=dom.window,d=w.document;
  const $=s=>d.querySelector(s),ev=s=>w.eval(s),click=s=>{const e=typeof s==='string'?$(s):s;assert.ok(e,'없는 요소: '+s);e.click()};
  r({dom,w,d,$,ev,click,tick:(ms=0)=>new Promise(t=>w.setTimeout(t,ms))})}));
}
const KEY='gyechaek-guandu-2';
const saved=(w,k=w.eval('BT.key'))=>JSON.parse(w.localStorage.getItem(k)||'{}');
const doneOf=w=>saved(w).done||{};
// 보고서 첫 줄('기록대로')의 a편 몫. Playwright로 다섯 전투를 끝까지 플레이해 확인한 값
const WANT={guandu:63,'red-cliff':76,fancheng:65,yiling:56,wuzhangyuan:40};

// 활동마다 정답대로 진행한다(Playwright 플레이 스크립트와 같은 방법). 활동 안에서 틀리게 고를 수 있으면 먼저 한 번 틀려 본다
async function solve(g,i){const {ev,click,$,d}=g,act=ev(`STAGES[${i}].act`),hid=m=>assert.equal($('#quiz').hidden,true,`임무 ${i+1}(${act}): ${m}`);
 hid('활동 전에는 확인 문제가 숨어 있어야 한다');
 if(act==='timeline'){click('#tguess button:nth-child(2)');
  for(let k=0;k<ev('K.timeline.cards.length');k++){const at=ev(`PARAS[K.timeline.cards[${k}].n].findIndex(p=>tlKey(p)===tlKey(K.timeline.cards[${k}].at))`);
   if(k===0){click(d.querySelectorAll(`#tc0 button`)[at>0?0:1]);click(`#t2 [data-k="0"] [data-cut]`);hid('틀린 시점을 고르면 확인 문제가 열리지 않아야 한다');assert.ok($('#t2 [data-k="0"] .fb').classList.contains('bad'),'틀린 시점 피드백')}
   click(d.querySelectorAll(`#tc${k} button`)[at]);click(`#t2 [data-k="${k}"] [data-cut]`)}}
 else if(act==='roster')for(let k=0;k<4;k++)click(d.querySelectorAll('#pc .pcard')[k].querySelector(`button[data-v="${ev(`PEOPLE1[${k}].ok`)===0?0:1}"]`));
 else if(act==='weights')click('#fix');
 else if(act==='average')click('#drop');
 else if(act==='sensitivity'){click('#run');await g.tick()} // 계산 연출 타이머(움직임 줄이기에서는 0ms)
 else if(act==='source'){click('#open');const ok=ev('K.q5.ask.ok');click(`#aopts .opt[data-k="${(ok+1)%ev('K.q5.ask.opts.length')}"]`);
  assert.ok($('#afb').classList.contains('bad'),'원문 질문 오답 피드백');hid('원문 질문을 틀리면 확인 문제가 열리지 않아야 한다');click(`#aopts .opt[data-k="${ok}"]`)}
 else if(act==='whatif'){click('#mv');click('#wopts .opt[data-v="env"]');hid('가정 하나만 눌러서는 확인 문제가 열리지 않아야 한다');click('#wopts .opt[data-v="zg"]')}
 else if(act==='network'){click('#nguess button');const cats=ev('K.network.cats.map(c=>c[0])');
  for(let k=0;k<ev('K.network.cards.length');k++){const ans=ev(`K.network.cards[${k}].ans`);
   if(k===0){click(`#nc0 button[data-v="${cats.find(c=>c!==ans)}"]`);assert.ok($('#ncards [data-k="0"] .fb').classList.contains('bad'),'관계 오답 피드백');hid('관계를 틀리게 붙이면 확인 문제가 열리지 않아야 한다')}
   click(`#nc${k} button[data-v="${ans}"]`)}}
 else if(act==='classify'){const n=ev('K.classify.cards.length'),keep=ev('K.classify.keep'),cats=ev('K.classify.cats.map(c=>c[0])'),who=ev('PP[K.classify.person].ko');
  const bar=()=>+[...d.querySelectorAll('#cbars .brow')].find(x=>x.firstChild.textContent===who).querySelector('b').textContent;
  assert.equal($('#c1').hidden,true,'조사하기를 누르기 전에는 단서 카드가 숨어 있어야 한다');click('#cstart');assert.equal($('#c1').hidden,false,'조사하기 → 단서 카드');
  let v=bar();const v0=v;
  for(let k=0;k<n;k++){const ans=ev(`K.classify.cards[${k}].ans`);
   assert.equal(d.querySelectorAll('#ccard .tag').length,1,'단서 카드는 한 번에 하나');assert.match($('#ccard .tag').textContent,new RegExp(`단서 ${k+1} / ${n}`));
   if(k===0){click(`#ccard .opt[data-v="${cats.find(c=>!ans.includes(c))}"]`);assert.ok($('#ccard .fb').classList.contains('bad'),'분류 오답 피드백');
    assert.equal($('#c2').hidden,true,'틀린 분류로 결과가 열리면 안 된다');assert.equal($('#cnext').hidden,true,'틀린 분류로 다음 단서가 열리면 안 된다');hid('틀린 분류로 확인 문제가 열리면 안 된다')}
   click(`#ccard .opt[data-v="${ans[0]}"]`);const nv=bar();
   assert.equal(nv,ans[0]===keep?v:v-1,`분류 ${k+1}: ${who} 막대는 '${keep}'이 아닌 단서마다 하나씩 줄어야 한다(${v}→${nv})`);v=nv;
   if(k<n-1){hid('단서가 남았는데 확인 문제가 열리면 안 된다');click('#cnext')}}
  assert.ok(v<v0,`${who} 막대가 줄어야 한다(${v0}→${v})`);assert.equal($('#c2').hidden,false,'모두 나누면 결과가 열려야 한다')}
 else throw new Error('테스트에 없는 활동: '+act);
 assert.equal($('#quiz').hidden,false,`임무 ${i+1}(${act}): 활동을 마치면 확인 문제가 열려야 한다`);return act}

// 열린 전투 하나를 프롤로그부터 보고서까지 플레이한다. 창은 열어 둔 채 돌려준다(실패하면 닫는다)
async function play(id,store){
 const g=await open(`?b=${id}&go=1`,store),{w,d,$,ev,click}=g;
 try{
  const bi=ev('BATTLE_LIST.indexOf(BT)'),nextB=ev('nextB?.id'),N=ev('N'),name=ev('BT.name');
  assert.equal(ev('BATTLE_ID'),id);assert.ok($('#pred'),`${id}: 앞 전투를 마쳤으면 ?go=1로 프롤로그가 보여야 한다`);
  assert.equal($('#go').disabled,true,`${id}: 짐작 전에는 원정 시작 버튼이 잠겨 있어야 한다`);assert.match($('#go').textContent,/원정 시작/);
  if(nextB)assert.equal(ev(`lockedBy(BATTLE_LIST[${bi+1}])?.id`),id,`${id}을 마치기 전에는 ${nextB}이 잠겨 있어야 한다`);
  click('#pred .opt[data-i="0"]');assert.equal($('#go').disabled,false,`${id}: 짐작을 고르면 원정 시작이 열려야 한다`);
  click('#go');assert.ok($('.mlist'),'원정 시작 → 임무 목록');assert.equal(d.querySelectorAll('.mlist .mrow').length,N);

  // 임무 N개: 틀린 답 → 그대로 미완료, 맞는 답 → 대화창을 눌러도 완료되지 않고 '임무 N 완료' 버튼으로만 완료
  click('#goNext');
  for(let i=0;i<N;i++){const at=`${id} 임무 ${i+1}`;
   assert.match($('.qhead .tag').textContent,new RegExp(`임무 ${i+1} / ${N}`));
   const act=await solve(g,i),ok=ev(`STAGES[${i}].check.ok`),n=ev(`STAGES[${i}].check.opts.length`);
   click(`#qopts .opt[data-k="${(ok+1)%n}"]`);
   assert.ok(!$('#qfb').hidden&&$('#qfb').classList.contains('bad'),`${at}: 틀린 답에 '다시 생각해 봅시다' 피드백`);
   assert.equal($('#clearBtn'),null,`${at}: 틀린 답으로 완료 버튼이 생기면 안 된다`);assert.equal(doneOf(w)[i+1],undefined,`${at}: 틀린 답으로 완료 저장되면 안 된다`);
   if(act==='roster'){ // 6. 명단 회귀: 맞게 고른 뒤 한 사람을 틀리게 바꾸면 확인 문제와 완료 버튼을 거둔다
    click(`#qopts .opt[data-k="${ok}"]`);assert.ok($('#clearBtn'));
    const k=ev('PEOPLE1.findIndex(p=>p.ok!==null)'),good=ev(`PEOPLE1[${k}].ok`),card=d.querySelectorAll('#pc .pcard')[k];
    click(card.querySelector(`button[data-v="${1-good}"]`));
    assert.equal($('#quiz').hidden,true,'명단을 틀리게 바꾸면 확인 문제가 다시 숨어야 한다');assert.equal($('#clearBtn'),null,'명단을 틀리게 바꾸면 완료 버튼이 없어져야 한다');
    click(card.querySelector(`button[data-v="${good}"]`));assert.equal($('#quiz').hidden,false,'다시 맞게 고르면 확인 문제가 돌아와야 한다')}
   click(`#qopts .opt[data-k="${ok}"]`);
   assert.ok($('#qfb').textContent.includes('맞습니다'));assert.match($('#clearBtn')?.textContent||'',new RegExp(`임무 ${i+1} 완료`),`${at}: 정답 뒤 완료 버튼`);
   click('.dlg .say');click('.dlg');click('.face');
   assert.equal($('.pop'),null,`${at}: 정답 뒤 대화창을 눌러도 완료 창이 뜨면 안 된다`);assert.equal(doneOf(w)[i+1],undefined,`${at}: 대화창 클릭으로 완료 저장되면 안 된다`);
   click('#clearBtn');assert.ok($('.pop'),`${at} 완료 창`);assert.ok(doneOf(w)[i+1],`${at} 완료가 저장되어야 한다`);
   click('#ok')}

  // 3. 전투 완료: 도구 모음 장면 → '다음 전투로'(마지막 전투엔 없음), 새 질문 → 보고서, 저장
  assert.ok($('.gather'),`${id}: 마지막 임무 뒤 도구 모음 장면`);await g.tick(5);
  if(nextB)assert.match($('#toNext')?.textContent||'',/다음 전투로/,`${id}: 완료 장면에 '다음 전투로' 버튼`);else assert.equal($('#toNext'),null,'마지막 전투 완료 장면에는 다음 전투로가 없어야 한다');
  assert.deepEqual(Object.keys(doneOf(w)).sort(),Array.from({length:N},(_,k)=>String(k+1)),`${id}: S.done ${N}칸이 localStorage에 저장`);
  click('#go');click('#rep');
  assert.ok($('.report'),'보고서가 그려져야 한다');assert.match($('.report .tag').textContent,new RegExp('계책 보고서 · '+name));
  const recs=[...d.querySelectorAll('.report ol li .dim')];assert.equal(recs.length,N);assert.ok(!recs.some(e=>e.textContent.includes('아직 하지 않음')),`${id}: 보고서에 임무 기록 ${N}개`);
  const a=ev('idx(null,"env")'),sa=ev('SA.short');
  assert.equal(a,WANT[id],`${id}: 기록대로 ${sa} 몫`);assert.ok($('.report .cmp .shr').textContent.includes(`${sa} ${a}`),`${id}: 보고서 첫 결과 줄에 ${sa} ${a}`);
  // 4. 다음 전투가 열린다
  if(nextB){assert.match($('.report #toNext')?.textContent||'',/다음 전투로/,`${id}: 보고서에 '다음 전투로'`);assert.equal(ev(`lockedBy(BATTLE_LIST[${bi+1}])`),null,`${id}을 마치면 ${nextB} 잠금이 풀려야 한다`);assert.equal(ev(`statusOf(BATTLE_LIST[${bi+1}])`),'시작 가능')}
  else{assert.equal($('.report #toNext'),null,'마지막 전투 보고서에는 다음 전투로가 없어야 한다');assert.ok(!$('.report').textContent.includes('다음 전투로'))}
  return {g,save:w.localStorage.getItem(ev('BT.key'))};
 }catch(e){w.close();throw e}
}

(async()=>{
 const t0=Date.now(),store={};
 // 1~4. 처음 온 사람: 관도 프롤로그 → 임무 4개 → 보고서 → 적벽 열림
 {const {g,save}=await play('guandu',{});
  try{g.click('#toBattles');assert.ok(!g.$('.cnode[data-i="1"]').classList.contains('sealed'),'전투 고르기에서 적벽이 봉인 표시가 아니어야 한다');
   assert.ok(g.$('.cnode[data-i="2"]').classList.contains('sealed'),'번성은 아직 잠겨 있어야 한다');store[KEY]=save}finally{g.w.close()}}
 const save=store[KEY];
 // 다른 창에서 적벽 열기: 관도 기록이 있으면 프롤로그, 없으면 전투 고르기로 돌려보낸다
 {const r=await open('?b=red-cliff&go=1',{[KEY]:save});try{assert.ok(r.$('#pred'),'관도 완료 기록이 있으면 적벽 프롤로그가 열려야 한다')}finally{r.w.close()}}
 {const r=await open('?b=red-cliff&go=1');try{assert.ok(r.$('.chron')&&!r.$('#pred'),'관도 기록이 없으면 적벽 대신 전투 고르기가 보여야 한다')}finally{r.w.close()}}

 // 5. 전투 고르기의 '이어서 하기'는 임무 목록을 연다(바로 임무로 들어가지 않는다)
 {const r=await open('?b=guandu',{[KEY]:JSON.stringify({pred:0,done:{1:'기록'},t:{}}),'gyechaek-last':'guandu'});
  try{r.click('.choice[data-i="1"]');assert.ok(r.$('.chron'));assert.match(r.$('#open').textContent,/이어서 하기/);r.click('#open');
   assert.ok(r.$('.mlist'),"'이어서 하기' → 임무 목록");assert.equal(r.$('.qhead'),null,"'이어서 하기'가 임무 화면을 바로 열면 안 된다")}finally{r.w.close()}}

 // 7. 망가진 저장값: 빈 화면 없이 첫 화면과 프롤로그가 그려진다
 for(const [q,bad] of [['?b=guandu','{"done":null,"t":5}'],['?b=guandu&go=1','{"done":null,"t":5}'],['?b=guandu','{망가짐']]){
  const r=await open(q,{[KEY]:bad,'gyechaek-last':'guandu','gyechaek-zg':'null'});
  try{assert.ok(r.$('#app').children.length>0,`망가진 저장(${bad})에서도 화면이 그려져야 한다`);assert.ok(r.$(q.includes('go')?'#pred':'.title .choice'),`망가진 저장(${bad}) ${q}`)}finally{r.w.close()}}

 // 9. 남은 네 전투를 시간순으로 끝까지. 앞 전투 기록이 없으면 잠겨 전투 고르기로, 앞 전투를 실제로 마친 저장이 있으면 프롤로그로 열린다
 const LIST=await open('').then(r=>{try{return r.ev('BATTLE_LIST.map(b=>({id:b.id,key:b.key}))')}finally{r.w.close()}});
 for(let i=1;i<LIST.length;i++){const {id,key}=LIST[i],prev=LIST[i-1],{[prev.key]:_,...before}=store;
  {const r=await open(`?b=${id}&go=1`,before);
   try{assert.equal(r.ev(`lockedBy(BATTLE_LIST[${i}])?.id`),prev.id,`${prev.id}을 마치기 전에는 ${id}이 잠겨 있어야 한다`);
    assert.ok(r.$('.chron')&&!r.$('#pred'),`${prev.id} 기록이 없으면 ${id} 대신 전투 고르기가 보여야 한다`);
    assert.ok(r.$(`.cnode[data-i="${i}"]`).classList.contains('sealed'),`${id}이 봉인 표시여야 한다`)}finally{r.w.close()}}
  const {g,save}=await play(id,store);g.w.close();store[key]=save}

 // 10. 전체 초기화: 진행 기록이 있을 때만 버튼, 그만두기는 그대로 두고, 지우기는 모든 전투 기록과 마지막 전투를 지운 뒤 첫 화면으로
 {const r=await open('',{});try{assert.doesNotMatch(r.$('.title').textContent,/데이터 실험/,"첫 화면에 '『삼국지연의』 데이터 실험'이 없어야 한다");
   r.click('.choice[data-i="1"]');assert.ok(r.$('.chron'));assert.equal(r.$('#wipeAll'),null,'기록이 없으면 전체 초기화 버튼이 없어야 한다')}finally{r.w.close()}}
 {const r=await open('?b=yiling',{...store,'gyechaek-last':'wuzhangyuan'}),ls=r.w.localStorage,snap=()=>JSON.stringify(Object.fromEntries(LIST.map(b=>[b.key,ls.getItem(b.key)]).concat([['last',ls.getItem('gyechaek-last')]])));
  try{assert.doesNotMatch(r.$('.title').textContent,/데이터 실험/);const before=snap();
   r.click('.choice[data-i="1"]');assert.match(r.$('#wipeAll')?.textContent||'',/전체 초기화/,'기록이 있으면 전투 고르기에 전체 초기화 버튼');
   r.click('#wipeAll');assert.ok(r.$('.pop #keep')&&r.$('.pop #wipe'),'전체 초기화 → 확인 창');
   r.click('#keep');assert.equal(r.$('.pop'),null,'그만두기 → 확인 창 닫힘');assert.equal(snap(),before,'그만두기는 기록을 지우면 안 된다');assert.ok(r.$('.chron'));
   r.click('#wipeAll');r.click('#wipe');
   for(const b of LIST)assert.equal(ls.getItem(b.key),null,`지우기 → ${b.key} 삭제`);assert.equal(ls.getItem('gyechaek-last'),null,"지우기 → 'gyechaek-last' 삭제");
   assert.ok(r.$('.title'),'지우기 → 첫 화면');assert.match(r.$('.choice[data-i="0"]').textContent,/관도대전부터 시작하기/,'지운 뒤 첫 화면은 처음부터 시작');
   r.click('.choice[data-i="1"]');assert.equal(r.$('#wipeAll'),null,'지운 뒤에는 전체 초기화 버튼이 없어야 한다')}finally{r.w.close()}}
 // 8. jsdomError(스크립트 오류 포함)가 하나도 없어야 한다. 걸러 내는 것 없음: '다음 전투로' 같은 페이지 이동은 누르지 않고 새 창으로 확인했다
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(`PASS game flow: 다섯 전투 시간순 잠금·프롤로그·임무 전부(오답→정답, 대화창 클릭으로 완료 안 됨)·완료 장면·보고서 몫(63·76·65·56·40)·이릉 분류·이어서 하기·명단 회귀·망가진 저장·전체 초기화 (${Date.now()-t0}ms)`);
})().catch(e=>{console.error(e);process.exitCode=1});
