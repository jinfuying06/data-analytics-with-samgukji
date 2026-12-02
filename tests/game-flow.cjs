// 계책록 게임(dist/game) 흐름 테스트: 관도 프롤로그 → 임무 4개 → 완료 창 → 보고서 → 적벽 열림, 그리고 지난 회귀들.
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
const doneOf=w=>JSON.parse(w.localStorage.getItem(KEY)||'{}').done||{};

// 활동마다 정답대로 진행한다(Playwright 플레이 스크립트와 같은 방법)
function solve(g,i){const {ev,click,$,d}=g,act=ev(`STAGES[${i}].act`);
 if(act==='timeline'){click('#tguess button:nth-child(2)');
  for(let k=0;k<ev('K.timeline.cards.length');k++){const at=ev(`PARAS[K.timeline.cards[${k}].n].findIndex(p=>tlKey(p)===tlKey(K.timeline.cards[${k}].at))`);
   if(k===0&&at>0){click(d.querySelectorAll(`#tc0 button`)[0]);click(`#t2 [data-k="0"] [data-cut]`);assert.equal($('#quiz').hidden,true,'틀린 시점을 고르면 확인 문제가 열리지 않아야 한다')}
   click(d.querySelectorAll(`#tc${k} button`)[at]);click(`#t2 [data-k="${k}"] [data-cut]`)}}
 else if(act==='roster')for(let k=0;k<4;k++)click(d.querySelectorAll('#pc .pcard')[k].querySelector(`button[data-v="${ev(`PEOPLE1[${k}].ok`)===0?0:1}"]`));
 else if(act==='weights')click('#fix');
 else if(act==='whatif'){click('#mv');click('#wopts .opt[data-v="env"]');click('#wopts .opt[data-v="zg"]')}
 else throw new Error('관도에 없는 활동: '+act);
 assert.equal($('#quiz').hidden,false,`임무 ${i+1}(${act}): 활동을 마치면 확인 문제가 열려야 한다`);return act}

(async()=>{
 const t0=Date.now();
 // 1. 처음 온 사람: 관도 프롤로그. 짐작을 고르기 전에는 '원정 시작'이 잠겨 있다
 let save;const g=await open('?b=guandu&go=1');const {w,d,$,ev,click}=g;
 try{
  assert.ok($('#pred'),'?go=1로 열면 프롤로그가 보여야 한다');
  assert.equal($('#go').disabled,true,'짐작 전에는 원정 시작 버튼이 잠겨 있어야 한다');assert.match($('#go').textContent,/원정 시작/);
  assert.equal(ev('lockedBy(BATTLE_LIST[1])?.id'),'guandu','관도를 마치기 전에는 적벽이 잠겨 있어야 한다');
  click('#pred .opt[data-i="0"]');assert.equal($('#go').disabled,false,'짐작을 고르면 원정 시작이 열려야 한다');
  click('#go');assert.ok($('.mlist'),'원정 시작 → 임무 목록');assert.equal(d.querySelectorAll('.mlist .mrow').length,4);

  // 2. 임무 4개: 틀린 답 → 그대로 미완료, 맞는 답 → 대화창을 눌러도 완료되지 않고 '임무 N 완료' 버튼으로만 완료
  click('#goNext');
  for(let i=0;i<4;i++){
   assert.match($('.qhead .tag').textContent,new RegExp(`임무 ${i+1} / 4`));
   const act=solve(g,i),ok=ev(`STAGES[${i}].check.ok`),n=ev(`STAGES[${i}].check.opts.length`);
   click(`#qopts .opt[data-k="${(ok+1)%n}"]`);
   assert.ok(!$('#qfb').hidden&&$('#qfb').classList.contains('bad'),`임무 ${i+1}: 틀린 답에 '다시 생각해 봅시다' 피드백`);
   assert.equal($('#clearBtn'),null,`임무 ${i+1}: 틀린 답으로 완료 버튼이 생기면 안 된다`);assert.equal(doneOf(w)[i+1],undefined);
   if(act==='roster'){ // 6. 명단 회귀: 맞게 고른 뒤 한 사람을 틀리게 바꾸면 확인 문제와 완료 버튼을 거둔다
    click(`#qopts .opt[data-k="${ok}"]`);assert.ok($('#clearBtn'));
    const k=ev('PEOPLE1.findIndex(p=>p.ok!==null)'),good=ev(`PEOPLE1[${k}].ok`),card=d.querySelectorAll('#pc .pcard')[k];
    click(card.querySelector(`button[data-v="${1-good}"]`));
    assert.equal($('#quiz').hidden,true,'명단을 틀리게 바꾸면 확인 문제가 다시 숨어야 한다');assert.equal($('#clearBtn'),null,'명단을 틀리게 바꾸면 완료 버튼이 없어져야 한다');
    click(card.querySelector(`button[data-v="${good}"]`));assert.equal($('#quiz').hidden,false,'다시 맞게 고르면 확인 문제가 돌아와야 한다')}
   click(`#qopts .opt[data-k="${ok}"]`);
   assert.ok($('#qfb').textContent.includes('맞습니다'));assert.match($('#clearBtn')?.textContent||'',new RegExp(`임무 ${i+1} 완료`),'정답 뒤 완료 버튼');
   click('.dlg .say');click('.dlg');click('.face');
   assert.equal($('.pop'),null,`임무 ${i+1}: 정답 뒤 대화창을 눌러도 완료 창이 뜨면 안 된다`);assert.equal(doneOf(w)[i+1],undefined,`임무 ${i+1}: 대화창 클릭으로 완료 저장되면 안 된다`);
   click('#clearBtn');assert.ok($('.pop'),`임무 ${i+1} 완료 창`);assert.ok(doneOf(w)[i+1],`임무 ${i+1} 완료가 저장되어야 한다`);
   click('#ok')}

  // 3. 전투 완료: 도구 모음 장면 → '다음 전투로' 버튼, 보고서, 저장
  assert.ok($('.gather'),'마지막 임무 뒤 도구 모음 장면');await g.tick(5);
  assert.match($('#toNext')?.textContent||'',/다음 전투로/,"완료 장면에 '다음 전투로' 버튼");
  assert.deepEqual(Object.keys(doneOf(w)).sort(),['1','2','3','4'],'S.done 네 칸이 localStorage에 저장');
  click('#go');click('#rep');
  assert.ok($('.report'),'보고서가 그려져야 한다');assert.match($('.report .tag').textContent,/계책 보고서 · 관도대전/);
  assert.equal(d.querySelectorAll('.report ol li .dim').length,4);assert.ok(![...d.querySelectorAll('.report ol li .dim')].some(e=>e.textContent.includes('아직 하지 않음')),'보고서에 임무 기록 네 개');
  assert.match($('.report #toNext').textContent,/다음 전투로/);

  // 4. 관도를 마치면 적벽이 열린다
  assert.equal(ev('lockedBy(BATTLE_LIST[1])'),null,'관도를 마치면 적벽 잠금이 풀려야 한다');assert.equal(ev('statusOf(BATTLE_LIST[1])'),'시작 가능');
  click('#toBattles');assert.ok(!$('.cnode[data-i="1"]').classList.contains('sealed'),'전투 고르기에서 적벽이 봉인 표시가 아니어야 한다');
  assert.ok($('.cnode[data-i="2"]').classList.contains('sealed'),'번성은 아직 잠겨 있어야 한다');
  save=w.localStorage.getItem(KEY);
 }finally{w.close()}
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

 // 8. jsdomError(스크립트 오류 포함)가 하나도 없어야 한다. 걸러 내는 것 없음: '다음 전투로' 같은 페이지 이동은 누르지 않고 새 창으로 확인했다
 assert.equal(errors.length,0,errors.join('\n'));
 console.log(`PASS game flow: 관도 프롤로그·임무 4개(오답→정답, 대화창 클릭으로 완료 안 됨)·완료 장면·보고서·적벽 열림·이어서 하기·명단 회귀·망가진 저장 (${Date.now()-t0}ms)`);
})().catch(e=>{console.error(e);process.exitCode=1});
