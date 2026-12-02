/* Draft: simpler presentation layer. Calculations and data are unchanged.
   Principle: one thing to do and one result per screen; terms are named only after the learner has done the thing. */

/* ---------- home: question, one-line story, prediction, start ---------- */
const journeyHomeFull=journeyHome;
journeyHome=function(){
 journeyHomeFull();
 const main=$("#main");main.classList.add("simple");
 main.querySelector('.experiment-intro')?.remove();
 main.querySelector('.experiment-river figcaption')?.remove();
 main.querySelector('.experiment-edition').textContent='소설 『삼국지연의』로 해 보는 데이터 실험';
 main.querySelector('.experiment-heading').insertAdjacentHTML('beforeend',
  `<p class="simple-story"><span class="keeper-welcome">어서 오세요. 지난날의 기록을 함께 펼쳐 보시지요.</span>208년 겨울, 적벽에서 손권·유비 연합군은 불로 조조군을 물리쳤습니다. <b>제갈량이 조조 편에 있었다면</b> 어떻게 됐을까요?</p>`);
 main.querySelector('.prediction-form legend').textContent='먼저 짐작해 보시지요';
 for(const sel of ['.journey-background','.journey-condition','.background-method'])main.querySelector(sel)?.remove();
 const status=$("#prediction-status");if(status&&!Number.isInteger(S.prediction))status.textContent='';
 const outline=main.querySelector('.journey-outline'),footer=main.querySelector('.prediction-footer');
 if(outline&&footer){
  const count=Object.keys(S.done).length,button=footer.querySelector('button[type="submit"]');
  const progress=document.createElement('div');progress.className='home-progress';
  outline.querySelector('summary').innerHTML=`<span class="home-progress-count">진행 ${count} / 6</span><span>과정 보기</span>`;
  progress.append(outline,button);progress.querySelectorAll("svg").forEach(icon=>icon.remove());footer.append(progress);
 }
};
RENDER[0]=journeyHome;

/* ---------- every stage: one "할 일" line; purpose folded; activity chips hidden ---------- */
const SIMPLE_TODO=[
 "네 사람의 기록을 보고, 명단에 올릴지 골라 보시지요.",
 "합계·평균·중앙값을 살피며, 누가 숫자를 끌어올리는지 찾아보시지요.",
 "배·불·계책에 점수를 매기고, 두 진영을 비교해 보시지요.",
 "점수 규칙 215가지를 계산하여, 결론이 달라지는지 살펴보시지요.",
 "조조의 ‘불’ 점수는 어느 기록에서 비롯되었을까요? 원문을 펼쳐 보시지요.",
 "제갈량을 조조 편으로 옮겨, 처음 짐작과 결과를 비교해 보시지요."
];
ST[0].q="명단에 올릴 인물을 살펴보시지요";ST[0].where="첫 번째 데이터 만들기";
/* why each stage matters for the final question, and the one idea to keep (shown, not folded) */
const SIMPLE_WHY=[
 ["누구를 세느냐에 따라 두 편의 인원이 달라집니다. 마지막 가정 실험도 여기서 정한 명단으로 계산합니다.","이름이 기록에 남았어도, 모두 이 싸움에 나온 것은 아니지요."],
 ["제갈량을 옮기기 전에, 한 사람이 숫자에 미치는 영향을 살펴야겠지요.","평균은 한 사람 때문에 크게 달라질 수 있습니다."],
 ["제갈량을 옮기면 그 사람의 점수도 함께 넘어갑니다. 여기서 정한 점수가 마지막 실험의 숫자가 되지요.","무엇을 세었는지에 따라 결과도 달라지지요."],
 ["제갈량을 옮긴 결과도 이 점수 규칙으로 계산합니다. 규칙 하나에만 기댄 결론이라면 그 결과를 믿기 어렵겠지요.","살펴본 점수 규칙에서 결론이 유지되는지 확인하는 일이지요."],
 ["마지막 실험에서는 이 점수가 그대로 옮겨 갑니다. 그 숫자가 무엇을 센 것인지 알아야 결과를 바르게 읽을 수 있지요.","숫자의 근거는 원문에서 살피는 법이지요."],
 ["이제 앞에서 만든 명단과 점수로 처음 질문을 살펴볼 차례입니다.","결과는 가정에 따라 달라지지요. 어떤 조건을 두었는지도 함께 남겨 주십시오."]
];
/* 장마다 시작할 때 '지금 어떤 데이터 분석을 하는지' 먼저 알려 줍니다 */
const CONCEPT=[
 ["분석 대상 정하기","무엇을 셀지 기준부터 정합니다. 누구를 넣고 빼느냐에 따라 모든 숫자가 달라지므로, 분석의 첫걸음입니다."],
 ["대표값: 평균과 중앙값","여러 숫자를 숫자 하나로 요약하는 값입니다. 평균은 아주 큰 값 하나에 끌려가고, 중앙값은 줄 세운 한가운데 값이라 덜 흔들립니다."],
 ["지표 설계와 가중치","직접 잴 수 없는 것을 셀 수 있는 것으로 바꾸고, 항목마다 점수(가중치)를 주어 숫자 하나로 만듭니다."],
 ["민감도 분석","점수 규칙 같은 가정을 바꿔도 결론이 그대로인지 확인합니다. 결론이 얼마나 단단한지 재는 방법입니다."],
 ["데이터 검증과 출처","숫자가 실제로 무엇을 센 것인지 원본 기록을 열어 확인합니다. 같은 글자라도 뜻이 다를 수 있습니다."],
 ["가정 실험(시뮬레이션)","조건 하나를 바꿔 결과를 비교합니다. 답에는 어떤 가정에서 나온 숫자인지를 함께 적습니다."]
];
/* 3장에서 세는 낱말: 자료와 집계 기준 화면의 규칙과 같습니다 */
const KW_CARD=`<section class="card pane kw-explain"><h3>배·불·계책은 무엇을 센 것일까요?</h3><p class="simple-note">번역문의 낱말이 아니라 <b>원문(한문)의 글자</b>를 셉니다. 인물의 이름이 나온 원문 문단에 아래 글자가 하나라도 있으면, 그 문단을 해당 항목 1로 셉니다. 적벽대전이 강 위에서 불로 싸운 전투라 이 세 가지를 골랐습니다.</p><dl class="kw-list"><div><dt>배</dt><dd><b lang="zh-Hant">船</b> 배 선 · <b lang="zh-Hant">舟</b> 배 주 · <b lang="zh-Hant">水軍</b> 수군 · <b lang="zh-Hant">艦</b> 싸움배 함<small>배와 수군이 나오는 장면</small></dd></div><div><dt>불</dt><dd><b lang="zh-Hant">火</b> 불 화 · <b lang="zh-Hant">燒</b> 사를 소 · <b lang="zh-Hant">焚</b> 불사를 분<small>불을 지르거나 불타는 장면</small></dd></div><div><dt>계책</dt><dd><b lang="zh-Hant">計</b> 꾀 계 · <b lang="zh-Hant">謀</b> 꾀할 모 · <b lang="zh-Hant">策</b> 꾀 책<small>꾀와 작전을 쓰는 장면</small></dd></div></dl><p class="simple-note">그래서 같은 글자라도 공격하는 장면, 당하는 장면, 대사 속 언급이 모두 1로 섞입니다. 5장에서 이 점을 원문으로 확인합니다.</p></section>`;
function simplifyStage(i){
 const main=$("#main");main.classList.add("simple");
 main.querySelector('.experiment-stage-context')?.remove();
 main.querySelector('.scene-hero .hero-sub')?.remove();
 main.querySelector('.subtitle')?.remove();
 const brief=main.querySelector('.mission-brief')||main.querySelector('.brief3');
 if(brief){const [why]=SIMPLE_WHY[i-1];brief.outerHTML=`<p class="stage-concept"><span>분석 개념</span><b>${esc(CONCEPT[i-1][0])}</b>${esc(CONCEPT[i-1][1])}</p><section class="simple-todo"><span>할 일</span><p>${esc(SIMPLE_TODO[i-1])}</p><span class="why-l">왜</span><p class="why">${esc(why)}</p></section>${i===3?KW_CARD:""}`}
 main.querySelectorAll('.step-h p').forEach(p=>{if(p.textContent.length>120){const t=p.textContent;p.outerHTML=`<details class="step-more"><summary>설명 보기</summary><p>${esc(t)}</p></details>`}});
}
/* 막대 위의 평균선. 사람을 빼면 그 막대가 흐려지고 평균선이 새 평균으로 옮겨 갑니다. */
function markAvg(el,max,v,from,outIdx=[],med=null){
 el.querySelectorAll(".bar").forEach((b,i)=>{const t=b.querySelector(".track");let m=t.querySelector(".avg-mark");if(!m){t.insertAdjacentHTML("beforeend",'<i class="avg-mark" aria-hidden="true"></i>');m=t.lastChild}m.style.left=`calc(${Math.min(100,v/max*100)}% - 1px)`;b.classList.toggle("out",outIdx.includes(i));
  if(med){let d=t.querySelector(".med-mark");if(!d){t.insertAdjacentHTML("beforeend",'<i class="med-mark" aria-hidden="true"></i>');d=t.lastChild}d.style.left=`calc(${Math.min(100,med.v/max*100)}% - 1px)`}});
 let k=el.nextElementSibling;if(!k||!k.classList.contains("avg-key")){el.insertAdjacentHTML("afterend",'<p class="avg-key"></p>');k=el.nextElementSibling}
 k.innerHTML=`<i aria-hidden="true"></i>평균 ${from!==undefined?`<s class="num">${fmt1(from)}</s> → `:""}<b class="num">${fmt1(v)}</b>${med?` <i class="mk-med" aria-hidden="true"></i>가운데 값 ${med.from!==undefined?`<s class="num">${fmt1(med.from)}</s> → `:""}<b class="num">${fmt1(med.v)}</b>`:""}${outIdx.length?` <span>· 흐린 막대는 뺀 사람</span>`:""}`;
}
const stageFull=stage;
stage=function(i,tasks,steps,check){stageFull(i,tasks,steps,check);simplifyStage(i)};

/* bold the fire keyword (火 → 불) inside quoted paragraphs; skip 불러/불구 etc. */
const hiFire=t=>esc(t).replace(/불(?![러렀구과평만안편어었])/g,'<b class="kw-fire">불</b>');

/* ---------- stage 1: decide four concrete people, then name what you did ---------- */
const PEOPLE1=[
 {n:"曹操",fact:"적벽 편 모든 회에 나옴",tip:"조조군을 이끈 인물이지요. 명단에서 빼면 조조의 기록도 계산에서 빠집니다."},
 {n:"許褚",fact:"2회 나옴",tip:"조조의 호위 장수이지요. 이 이야기에서는 두 회에 등장합니다."},
 {n:"夏侯淵",fact:"딱 1회, 이름만 한 번",tip:"한 회에 이름이 언급됩니다. 이번 분석에 포함할지 생각해 보시지요."},
 {n:"袁紹",fact:"5회 나옴 · 6년 전 사망한 조조의 옛 적<small class=\"pcard-why\">데이터에 '위'로 들어간 이유: 정사 『삼국지』가 원소의 전기를 「위서」에 실어서</small>",tip:"원소는 조조의 옛 적이지요. 여기서는 이름만 언급됩니다. 자료의 ‘위’ 분류를 곧바로 조조군 소속으로 읽어서는 곤란하겠지요."}
];
const rosterTotals=()=>{const r=roster(),w=r.filter(n=>PP[n].f==='wei').length;return {all:r.length,wei:w,ally:r.length-w}};
RENDER[1]=()=>{
 const L=S.t.s1d=S.t.s1d||{};
 const cards=PEOPLE1.map(p=>`<div class="pcard" data-n="${p.n}"><div class="pcard-h"><i class="dot" style="background:${fcol(PP[p.n].f)}"></i><b>${PP[p.n].ko}</b><span>${FN[PP[p.n].f]}</span></div><p class="pcard-fact">${p.fact}</p><div class="pick" role="group" aria-label="${PP[p.n].ko}"><button data-v="1">명단에 넣기</button><button data-v="0">명단에서 빼기</button></div><p class="pcard-tip" hidden>${p.tip}</p></div>`).join('');
 originalStageRenderer(1,[["s1","cards","네 사람 정하기"]],
  step(1,"데이터에 '위'로 분류된 네 사람, 모두 조조군으로 셀까요?","",`<div class="pcards" id="pcards">${cards}</div>`)+
  `<section class="stepsec" id="s1reveal" hidden></section>`,
  {q:"기록을 살펴보니, 무엇을 알 수 있었습니까?",opts:["기록만 보면 셀 사람이 저절로 정해집니다.","누구를 명단에 올리느냐에 따라 숫자가 달라집니다.","이름이 나온 사람은 모두 싸움에 참여했습니다."],ok:1,
   good:"이름이 나온 사람을 모두 세면 분석에 맞지 않는 인물도 포함되지요. 먼저 누구를 셀지 정해야 하는 까닭입니다.",bad:"원소처럼 이름만 언급된 인물을 떠올려 보시지요.",
   ev:()=>{const t=rosterTotals();return `내 기준: ${S.rule.min}회 이상 · 죽은 사람 ${S.rule.dead?'뺌':'셈'} → 조조군 ${t.wei}명, 연합군 ${t.ally}명`}});
 simplifyStage(1);
 const reveal=$("#s1reveal");
 const apply=()=>{const pick=n=>L[n];
  S.rule.min=pick("夏侯淵")===1?1:pick("許褚")===1?2:3;S.rule.dead=pick("袁紹")===1?0:1;save()};
 const drawCards=()=>{for(const c of $$("#pcards .pcard")){const v=L[c.dataset.n];c.querySelectorAll('.pick button').forEach(b=>b.setAttribute('aria-pressed',String(v!==undefined&&+b.dataset.v===v)));c.classList.toggle('chosen',v!==undefined)}};
 const drawReveal=()=>{
  const all=PEOPLE1.every(p=>L[p.n]!==undefined);if(!all){reveal.hidden=true;return}
  apply();setT("s1","cards");
  $$("#pcards .pcard-tip").forEach(t=>t.hidden=false);
  const t=rosterTotals();
  reveal.hidden=false;
  reveal.innerHTML=`<header class="step-h"><span class="sno">활동 2</span><h2>방금 하신 일이 ‘기준 정하기’입니다</h2></header>
   <section class="card pane simple-result"><p class="rule-line">내 기준: <b>${S.rule.min}회 이상 나온 사람</b>만, 이미 죽은 사람은 <b>${S.rule.dead?'빼고':'넣고'}</b></p>
   <div class="sides"><div class="side"><i style="background:var(--wei)"></i><span>조조군</span><b class="num">${t.wei}<small>명</small></b></div><div class="side"><i style="background:linear-gradient(90deg,var(--wu),var(--shu))"></i><span>손권·유비 연합군</span><b class="num">${t.ally}<small>명</small></b></div></div>
   <p class="simple-note">기록에 이름이 나온 ${DB.length}명 중 <b>${t.all}명</b>을 셉니다. 이 명단으로 마지막 실험까지 계산하는 것이지요.</p>
   <details class="step-more"><summary>다른 기준도 살펴보기</summary><div class="ctrls">${seg("rMin",[[1,"1회 이상"],[2,"2회 이상"],[3,"3회 이상"]],S.rule.min,"최소 등장")}${seg("rDead",[[1,"죽은 사람 빼기"],[0,"넣기"]],S.rule.dead,"사망자")}</div><p class="simple-note" id="altNote"></p></details></section>`;
  const alt=()=>{const a=rosterTotals();$("#altNote").textContent=`→ 조조군 ${a.wei}명 · 연합군 ${a.ally}명 (모두 ${a.all}명)`;};
  onSeg("rMin",v=>{S.rule.min=+v;save();alt()});onSeg("rDead",v=>{S.rule.dead=+v;save();alt()});alt();
 };
 $("#pcards").addEventListener('click',e=>{const b=e.target.closest('.pick button');if(!b)return;L[b.closest('.pcard').dataset.n]=+b.dataset.v;save();drawCards();drawReveal()});
 drawCards();drawReveal();
};

/* ---------- shared bits for stages 2–6 ---------- */
const SIDE2=[['wei','조조군','var(--wei)'],['ally','손권·유비 연합군','linear-gradient(90deg,var(--wu),var(--shu))']];
/* ===== 움직이는 차트 =====
   값이 바뀌면 다시 그리지 않고 그 자리에서 고쳐서, 막대와 깃발이 움직이고 숫자가 올라가거나 내려갑니다. */
const REDUCED=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
function tween(el,to,fmtv=v=>v){const from=+el.dataset.v;el.dataset.v=to;if(isNaN(from)||from===to||REDUCED()||typeof requestAnimationFrame!=="function"){el.textContent=fmtv(to);return}
 const t0=performance.now(),run=t=>{const k=Math.min(1,(t-t0)/450),e=1-Math.pow(1-k,3);el.textContent=fmtv(Math.round(from+(to-from)*e));if(k<1)requestAnimationFrame(run)};requestAnimationFrame(run)}
const fmtN=v=>Number(v).toLocaleString("ko-KR");
/* 줄다리기: 두 진영의 몫이 한 줄에서 맞섭니다 */
const twoSides=(vals,unit='')=>{const t=(vals.wei+vals.ally)||1,w=vals.wei/t*100;return `<div class="tug" role="img" aria-label="조조군 ${vals.wei}${unit}, 손권·유비 연합군 ${vals.ally}${unit}">
 <div class="tug-nums"><span class="tug-n wei"><i></i>조조군 <b class="num" data-v="${vals.wei}">${fmtN(vals.wei)}</b><small>${unit}</small><em class="tug-d"></em></span><span class="tug-n ally"><em class="tug-d"></em>손권·유비 연합군 <b class="num" data-v="${vals.ally}">${fmtN(vals.ally)}</b><small>${unit}</small><i></i></span></div>
 <div class="tug-rope" aria-hidden="true"><i class="tug-ghost"></i><i class="tug-wei" style="width:${w}%"></i><i class="tug-ally" style="width:${100-w}%"></i><i class="tug-mid"></i></div>
 <p class="tug-share" aria-hidden="true"><span>${Math.round(w)}%</span><span>${100-Math.round(w)}%</span></p></div>`};
/* 이미 그려진 줄다리기는 고쳐서 움직이게 합니다. ghost:true면 줄어든 몫을 빗금으로 남깁니다. */
function paintSides(el,vals,unit='',{ghost=false}={}){
 if(el.dataset.hold==="1"){el._pending=[vals,unit,{ghost}];return}
 const g=el.querySelector('.tug');if(!g){el.innerHTML=twoSides(vals,unit);return}
 const t=(vals.wei+vals.ally)||1,w=vals.wei/t*100,wb=g.querySelector('.tug-wei'),old=parseFloat(wb.style.width);
 const gh=g.querySelector('.tug-ghost');if(ghost&&w<old){gh.style.width=old+'%';gh.classList.add('on')}else if(!ghost){gh.classList.remove('on')}
 wb.style.width=w+'%';g.querySelector('.tug-ally').style.width=(100-w)+'%';
 const sh=g.querySelectorAll('.tug-share span');sh[0].textContent=Math.round(w)+'%';sh[1].textContent=(100-Math.round(w))+'%';
 g.setAttribute('aria-label',`조조군 ${vals.wei}${unit}, 손권·유비 연합군 ${vals.ally}${unit}`);
 [['wei',0],['ally',1]].forEach(([k,n])=>{const box=g.querySelectorAll('.tug-n')[n],b=box.querySelector('b'),d=box.querySelector('.tug-d'),diff=vals[k]-(+b.dataset.v);
  if(diff){d.textContent=(diff>0?'+':'−')+fmtN(Math.abs(diff));d.className='tug-d '+(diff>0?'up':'down');void d.offsetWidth;d.classList.add('pop')}tween(b,vals[k],fmtN)});
}
/* 3장 점수판: +/−로 고른 점수는 '계산하기'를 눌러야 그래프에 반영됩니다 */
document.addEventListener("click",e=>{
 const sc=document.getElementById("score3");if(!sc)return;
 const st=e.target.closest?.("#wts3 button[data-w]"),fx=e.target.closest?.("#fixW");
 if(st&&!st.disabled){sc.dataset.hold="1";sc.closest(".simple-result")?.classList.add("stale");const b=document.getElementById("fixW");if(b)b.textContent="바뀐 점수로 계산하기"}
 if(fx&&!fx.disabled&&sc.dataset.hold==="1"){sc.dataset.hold="";sc.closest(".simple-result")?.classList.remove("stale");if(sc._pending){const p=sc._pending;sc._pending=null;paintSides(sc,...p)}fx.textContent="이 점수로 계산하기"}
},true);
/* 막대 몇 개를 흐리게(뺀 사람) 표시합니다 */
const outBars=(el,idx)=>el.querySelectorAll('.bar').forEach((b,i)=>b.classList.toggle('out',idx.includes(i)));
/* 전투 지수 게이지: 50을 가운데 둔 판에서 깃발이 움직이고, 지나온 값은 흔적 점으로, 가장 낮은 기록은 표시로 남습니다. */
const gaugeHTML=i=>`<div class="gauge" data-v="${i}"><div class="g-head"><b class="num g-v" data-v="${i}">${i}</b><span class="g-verdict">${wiVerdict(i)}</span><em class="g-d" aria-live="polite"></em></div><div class="g-track" aria-hidden="true"><i class="g-band"></i><i class="g-mid"></i><i class="g-fill ${i>=50?'ally':'wei'}" style="left:${Math.min(i,50)}%;width:${Math.abs(i-50)}%"></i><span class="g-trail"></span><i class="g-best" hidden><span></span></i><i class="g-pin" style="left:${i}%"></i></div><div class="g-scale" aria-hidden="true"><span>조조군 앞섬</span><span>비슷함</span><span>연합군 앞섬</span></div></div>`;
function gauge(el,i,{trail=false,best=null}={}){
 let g=el.querySelector('.gauge');if(!g){el.innerHTML=gaugeHTML(i);g=el.querySelector('.gauge')}
 const prev=+g.dataset.v;g.dataset.v=i;
 const f=g.querySelector('.g-fill');f.className='g-fill '+(i>=50?'ally':'wei');f.style.left=Math.min(i,50)+'%';f.style.width=Math.abs(i-50)+'%';
 g.querySelector('.g-pin').style.left=i+'%';g.querySelector('.g-verdict').textContent=wiVerdict(i);tween(g.querySelector('.g-v'),i);
 const d=g.querySelector('.g-d');if(prev!==i&&!isNaN(prev)){d.textContent=(i>prev?'+':'−')+Math.abs(i-prev);d.className='g-d '+(i>prev?'up':'down');void d.offsetWidth;d.classList.add('pop')}
 if(trail&&!isNaN(prev)&&prev!==i){const tr=g.querySelector('.g-trail');if(!tr.querySelector(`[data-v="${prev}"]`))tr.insertAdjacentHTML('beforeend',`<i data-v="${prev}" style="left:${prev}%"></i>`)}
 const b=g.querySelector('.g-best');if(best!==null){b.hidden=false;b.style.left=best+'%';b.firstChild.textContent=`최저 ${best}`}
}
const named=(term,text)=>`<section class="card pane named"><span class="named-tag">방금 한 것</span><h3>${term}</h3><p>${text}</p></section>`;
const reveal=(id)=>`<div class="named-wrap" id="${id}" hidden></div>`;
const show=(id,html)=>{const el=$("#"+id);el.innerHTML=html;el.hidden=false};
const fmt1=x=>Number.isInteger(x)?String(x):x.toFixed(1);
const facMembers=f=>roster().filter(n=>PP[n].f===f);

/* ---------- stage 2: one person can lift an average ---------- */
SIMPLE_TODO[1]="세 진영의 평균 등장 횟수를 살펴보시지요. 촉의 숫자가 높은 까닭은 무엇일까요?";
ST[1].q="평균에 가려진 한 사람을 찾아보시지요";
RENDER[2]=()=>{
 const L=S.t.s2d=S.t.s2d||{};
 const fac=[['shu','촉'],['wu','오'],['wei','위']];
 const avgOf=(f,drop)=>{let v=facMembers(f).map(n=>PP[n].pa).sort((a,b)=>b-a);if(drop)v=v.slice(1);return avg(v)};
 const top=f=>facMembers(f).sort((a,b)=>PP[b].pa-PP[a].pa)[0];
 const shuTop=top('shu');
 originalStageRenderer(2,[["s2","drop","가장 많이 나온 사람 빼 보기"]],
  step(1,"한 사람이 평균 몇 문단에 나올까요?","",`<section class="card pane"><div class="avgs" id="avgs"></div><p class="simple-note" id="avgNote"></p></section>`)+
  step(2,`촉 사람들을 한 명씩 보면`,"",`<section class="card pane"><div class="bars" id="shuBars"></div><p class="simple-note" id="shuNote"></p><button class="btn" id="dropTop">${esc(PP[shuTop]?.ko||'')} 빼고 다시 계산하기</button><div id="dropRes"></div></section>`)+
  reveal('s2name'),
  {q:"촉의 평균을 높인 것은 무엇이었습니까?",opts:["촉의 인물이 모두 많이 등장했기 때문입니다.","한 사람이 많이 등장하여 평균을 끌어올렸기 때문입니다.","촉의 인원이 가장 많기 때문입니다."],ok:1,
   good:"평균은 한 사람의 큰 숫자에 쉽게 끌려갑니다. 그래서 가운데 값(중앙값)도 함께 봅니다.",bad:"막대를 살펴보시지요. 유독 긴 막대가 하나 보입니다.",
   ev:()=>`촉 평균 ${fmt1(avgOf('shu'))} → ${PP[shuTop]?.ko} 빼면 ${fmt1(avgOf('shu',1))} · 중앙값 촉 ${fmt1(median(facMembers('shu').map(n=>PP[n].pa)))}`});
 simplifyStage(2);
 const mx=Math.max(...fac.map(([f])=>avgOf(f)));
 const rank=[...fac].sort((a,b)=>avgOf(b[0])-avgOf(a[0]));
 $("#avgNote").textContent=`한 사람은 평균 ${rank.map(([f,l])=>`${l} ${fmt1(avgOf(f))}문단`).join(', ')}에 나옵니다. ${rank[0][1]}${jo(rank[0][1],"이","가")} 가장 높습니다.`;
 $("#avgs").innerHTML=fac.map(([f,l])=>`<div class="avg"><span><i class="dot" style="background:var(--${f})"></i>${l}</span><b class="num">${fmt1(avgOf(f))}</b><span class="track"><span class="fill" style="width:${avgOf(f)/mx*100}%;background:var(--${f})"></span></span></div>`).join('');
 const members=facMembers('shu').sort((a,b)=>PP[b].pa-PP[a].pa);
 bars($("#shuBars"),members.map(n=>({label:PP[n].ko,v:PP[n].pa,c:fcol('shu')})),PP[members[0]].pa,'');markAvg($("#shuBars"),PP[members[0]].pa,avgOf('shu'));
 $("#shuNote").textContent=`${PP[shuTop].ko}${jo(PP[shuTop].ko,"은","는")} ${PP[shuTop].pa}문단에 나오고, 나머지 촉 사람들은 평균 ${fmt1(avgOf('shu',1))}문단에 나옵니다. 한 사람이 촉의 평균을 크게 끌어올리고 있습니다.`;
 const done=()=>{
  $("#dropTop").hidden=true;
  markAvg($("#shuBars"),PP[members[0]].pa,avgOf('shu',1),avgOf('shu'),[0]);
  {const rk=[...fac].sort((a,b)=>avgOf(b[0],b[0]==='shu')-avgOf(a[0],a[0]==='shu'));$("#avgNote").textContent=`${PP[shuTop].ko}${jo(PP[shuTop].ko,"을","를")} 빼면 촉은 ${fmt1(avgOf('shu',1))}문단으로 내려가, ${rk.map(([f,l])=>`${l} ${fmt1(avgOf(f,f==='shu'))}`).join(', ')} 순이 됩니다. 한 사람 때문에 순위까지 바뀌었습니다.`}
  $("#avgs").innerHTML=fac.map(([f,l])=>{const v=avgOf(f,f==='shu');return `<div class="avg"><span><i class="dot" style="background:var(--${f})"></i>${l}</span><b class="num">${f==='shu'?`<s>${fmt1(avgOf(f))}</s> `:""}${fmt1(v)}</b><span class="track"><span class="fill" style="width:${v/mx*100}%;background:var(--${f})"></span></span></div>`}).join('');
  $("#dropRes").innerHTML=`<p class="big-change">촉 평균 <b class="num">${fmt1(avgOf('shu'))}</b> → <b class="num">${fmt1(avgOf('shu',1))}</b></p><p class="simple-note">${esc(PP[shuTop].ko)} 한 명이 빠지자 평균이 크게 내려갔습니다.</p>`;
  show('s2name',named("평균의 함정","한 사람의 숫자가 아주 크면 평균이 함께 올라가서 '다들 많이 나온 것처럼' 보입니다. 줄을 세웠을 때 가운데 사람의 값인 중앙값도 함께 살펴야겠지요.")+
   `<section class="card pane"><p class="simple-note">가운데 값으로 보면</p><div class="avgs">${fac.map(([f,l])=>`<div class="avg"><span><i class="dot" style="background:var(--${f})"></i>${l}</span><b class="num">${fmt1(median(facMembers(f).map(n=>PP[n].pa)))}</b></div>`).join('')}</div></section>`);
 };
 $("#dropTop").onclick=()=>{L.dropped=1;save();setT("s2","drop");done()};
 if(L.dropped)done();
};

/* ---------- stage 3: build a score from words in the text ---------- */
SIMPLE_TODO[2]="적벽은 강 위에서 불을 사용한 전투이지요. 배·불·계책의 기록으로 두 진영을 비교해 보시지요.";
ST[2].q="두 진영을 견줄 기준을 세워 보시지요";
RENDER[3]=()=>{
 const ex=(EVID['周瑜']||{}).fire;
 const zy=PP['周瑜'].yy;
 originalStageRenderer(3,[["s3","weight","점수 정하기"]],
  step(1,"기록에서 '배·불·계책'을 셉니다","",`<section class="card pane"><p class="simple-note">예: 주유의 이름이 나온 문단 중에</p><div class="kcount"><div><b class="num">${zy[0]}</b><span>배(船) 글자가 나온 문단</span></div><div><b class="num">${zy[1]}</b><span>불(火) 글자가 나온 문단</span></div><div><b class="num">${zy[2]}</b><span>계책(計) 글자가 나온 문단</span></div></div>${ex?`<details class="step-more"><summary>'불' 글자가 나온 문단 하나 보기</summary><blockquote class="evq">${hiFire(ex[1])}</blockquote></details>`:''}</section>`)+
  step(2,"무엇에 무게를 둘지 정해 보시지요","",`<div class="cols"><section class="card pane"><div class="weights" id="wts3"></div><button class="btn" id="fixW">이 점수로 계산하기</button></section><section class="card pane simple-result"><p class="simple-note">두 진영의 점수</p><div id="score3"></div><p class="simple-note" id="ratio3"></p></section></div>`)+
  reveal('s3name'),
  {q:"이 점수가 재는 것은 무엇일까요?",opts:["장수의 실제 능력입니다.","인물의 이름과 배·불·계책 글자가 함께 나온 정도입니다.","전투에서 세운 공입니다."],ok:1,
   good:"글자를 센 숫자입니다. 모두에게 같은 규칙을 쓰므로 서로 비교할 수 있습니다.",bad:"첫 활동에서 무엇을 세었는지 떠올려 보시지요.",
   ev:()=>{const s=fs("yy");return `점수(배 ${S.w.ship}·불 ${S.w.fire}·계책 ${S.w.plan}): 연합군 ${s.wu+s.shu} vs 조조군 ${s.wei}`}});
 simplifyStage(3);
 const draw=()=>{
  $("#wts3").innerHTML=[['ship','배'],['fire','불'],['plan','계책']].map(([k,l])=>`<div class="w"><span>${l} 1번에</span><span class="stepper-n"><button data-w="${k}" data-d="-1" aria-label="${l} 점수 내리기">−</button><output class="num">${S.w[k]}점</output><button data-w="${k}" data-d="1" aria-label="${l} 점수 올리기">+</button></span></div>`).join('');
  const s=fs("yy"),A=s.wu+s.shu,W=s.wei;
  paintSides($("#score3"),{wei:W,ally:A},'점');
  $("#ratio3").textContent=W?`연합군 점수가 조조군의 약 ${(A/W).toFixed(1)}배`:'';
 };
 $("#wts3").addEventListener('click',e=>{const b=e.target.closest('button[data-w]');if(!b)return;const k=b.dataset.w;S.w[k]=Math.max(0,Math.min(5,S.w[k]+ +b.dataset.d));save();draw()});
 const fix=()=>{setT("s3","weight");show('s3name',named("지표 만들기","'무엇을 셀지'와 '몇 점을 줄지'를 정해 숫자 하나로 만든 것을 지표라고 합니다. 이 점수가 마지막 실험에서 그대로 쓰입니다."))};
 $("#fixW").onclick=fix;if(tk("s3","weight"))fix();
 draw();
};

/* ---------- stage 4: does the answer survive other people's scoring? ---------- */
SIMPLE_TODO[3]="불만, 배만, 계책만 세는 규칙으로도 계산해 보고, 215가지 규칙 전부에서 결론이 유지되는지 확인해 보시지요.";
ST[3].q="점수를 달리 매겨도 같은 결론에 이를까요?";
RENDER[4]=()=>{
 const L4=S.t.s4d=S.t.s4d||{};
 const r=roster(),A=r.filter(n=>PP[n].f!=="wei"),W=r.filter(n=>PP[n].f==="wei");
 const lead=w=>{const a=A.reduce((s,n)=>s+scoreOf(n,"yy",w),0),b=W.reduce((s,n)=>s+scoreOf(n,"yy",w),0);return {a,b}};
 const FRIENDS=[["불에만 무게를 두겠습니다",{ship:0,fire:5,plan:0}],["배에만 무게를 두겠습니다",{ship:5,fire:0,plan:0}],["계책에만 무게를 두겠습니다",{ship:0,fire:0,plan:5}]];
 originalStageRenderer(4,[["s4","run","모든 점수 규칙 계산하기"]],
  step(1,"이런 점수 규칙도 생각해 볼 수 있지요","눌러 보면 그 규칙의 결과만 미리 볼 수 있습니다. 모든 규칙은 다음 활동에서 한꺼번에 계산합니다.",`<div class="pcards three" id="friends">${FRIENDS.map(([t,w],i)=>`<div class="pcard"><div class="pcard-h"><b>“${t}”</b></div><p class="pcard-fact">배 ${w.ship} · 불 ${w.fire} · 계책 ${w.plan}</p><button class="btn ghost" data-i="${i}">계산해 보기</button><p class="pcard-tip" hidden></p></div>`).join('')}</div>`)+
  step(2,"가능한 점수 규칙을 모두 살펴보시지요","",`<section class="card pane"><p class="simple-note">배·불·계책에 0~5점을 주는 모든 경우는 215가지입니다.</p><button class="btn" id="runAll">215가지 전부 계산하기</button><div id="allRes"></div></section>`)+
  reveal('s4name'),
  {q:"점수 규칙을 다 바꿔 봐도 연합군이 앞섰다면?",opts:["점수 규칙은 어떻게 정해도 상관없습니다.","살펴본 범위에서 결론이 점수 규칙에 크게 흔들리지 않습니다.","연합군이 반드시 이깁니다."],ok:1,
   good:"규칙을 바꿔도 같은 답이 나오면 그 답을 더 믿을 수 있습니다. 다만 '이 기록으로 센 점수'라는 조건은 남습니다.",bad:"215가지 결과를 살펴보시지요.",
   ev:()=>`215가지 점수 규칙 중 ${L4.win}가지에서 연합군 점수가 더 높음`});
 simplifyStage(4);
 $("#friends").addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;const [t,w]=FRIENDS[+b.dataset.i],{a,b:bb}=lead(w);const tip=b.nextElementSibling;tip.hidden=false;tip.innerHTML=twoSides({wei:bb,ally:a},'점')+`<span class="tip-v">${a>bb?'그래도 연합군이 앞섭니다':'조조군이 앞섭니다'}</span>`});
 const run=()=>{let win=0,tot=0;for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let c=0;c<=5;c++){if(!a&&!b&&!c)continue;tot++;const x=lead({ship:a,fire:b,plan:c});if(x.a>x.b)win++}
  L4.win=win;L4.tot=tot;save();setT("s4","run");
  const cells=[];for(let a=0;a<=5;a++)for(let b=0;b<=5;b++)for(let c=0;c<=5;c++){if(!a&&!b&&!c)continue;const x=lead({ship:a,fire:b,plan:c});cells.push(`<i class="${x.a>x.b?"a":"w"}" style="--k:${cells.length}" title="배 ${a} · 불 ${b} · 계책 ${c} → ${x.a>x.b?"연합군":"조조군"} 앞섬"></i>`)}
  $("#allRes").innerHTML=`<p class="big-change"><b class="num">${win}</b> / ${tot}가지에서 연합군이 앞섭니다</p><div class="waffle" role="img" aria-label="점수 규칙 ${tot}가지 중 ${win}가지에서 연합군이 앞섬">${cells.join("")}</div><p class="waffle-key"><span><i class="a"></i>연합군 앞섬 ${win}</span><span><i class="w"></i>조조군 앞섬 ${tot-win}</span><span>칸 하나가 점수 규칙 하나입니다. 칸에 마우스를 올리면 그 규칙이 보입니다.</span></p>`;$("#runAll").hidden=true;
  show('s4name',named("민감도 확인","내가 정한 점수 대신 다른 점수를 넣어 봐도 결론이 같은지 확인하는 것입니다. 거의 모든 경우에 같다면, 결론이 점수 고르기에 달려 있지 않다는 뜻입니다."))};
 $("#runAll").onclick=run;if(tk("s4","run"))run();
};

/* ---------- stage 5: read the record behind a surprising number ---------- */
// 원문을 먼저 읽고, 읽은 내용에 대한 질문에 맞음/틀림 피드백을 준다 (학습 확인 퀴즈와 같은 말씨)
const ask5Html=(title,sub,opts,n=3)=>`<div class="named-wrap" id="ask5sec" hidden>${step(n,title,sub,`<section class="card pane"><div class="pick wide" id="ask5">${opts.map((o,i)=>`<button data-v="${i}">${esc(o)}</button>`).join("")}</div><p class="pcard-tip" id="askfb5" hidden></p></section>`)}</div>`;
const ask5Wire=(L5,cfg,onRight)=>{
 const draw=()=>{$$("#ask5 button").forEach(b=>b.setAttribute("aria-pressed",String(L5.a!==undefined&&+b.dataset.v===L5.a)));
  const fb=$("#askfb5");if(L5.a===undefined){fb.hidden=true;return}
  const ok=L5.a===cfg.ok;fb.hidden=false;
  fb.innerHTML=ok?`<b class="ok">맞습니다.</b> ${cfg.good}`:`<b class="warn">다시 생각해 보시지요.</b> ${cfg.bad}`;
  if(ok)onRight()};
 $("#ask5").addEventListener("click",ev=>{const b=ev.target.closest("button");if(!b)return;L5.a=+b.dataset.v;save();draw()});
 return draw};
SIMPLE_TODO[4]="조조의 ‘불’ 점수가 높게 나왔습니다. 어떤 장면에서 비롯되었는지 원문을 펼쳐 보시지요.";
ST[4].q="숫자가 비롯된 기록을 펼쳐 보시지요";
RENDER[5]=()=>{
 const L5=S.t.s5d=S.t.s5d||{};
 const top=roster().map(n=>({n,v:PP[n].yy[1]})).sort((a,b)=>b.v-a.v).slice(0,4);
 const e=(EVID['曹操']||{}).fire;
 originalStageRenderer(5,[["s5","victim","원문 읽기"]],
  step(1,"'불' 글자와 함께 나온 횟수","",`<section class="card pane"><div class="bars" id="fire5"></div></section>`)+
  step(2,"원문을 먼저 읽어 보시지요","조조와 '불' 글자가 함께 나온 문단입니다.",`<section class="card pane"><button class="btn" id="open5">원문 펼치기</button><div id="txt5"></div></section>`)+
  ask5Html("조조는 불을 잘 다뤘을까요?","방금 읽은 문단을 보고 골라 보세요.",["불을 지르는 쪽입니다.","원문만으로는 알 수 없습니다.","불에 당해 달아나고 있습니다."])+
  reveal('s5name'),
  {q:"조조의 '불' 숫자가 높았던 이유는?",opts:["조조가 불을 가장 잘 다뤄서","불에 당한 장면에서도 '불' 글자가 함께 나와서","기록이 잘못돼서"],ok:1,
   good:"글자를 센 숫자는 불을 지른 쪽과 당한 쪽을 구분하지 못합니다. 그래서 숫자가 이상하면 원문을 확인합니다.",bad:"원문에서 조조가 무엇을 하는지 살펴보시지요.",
   ev:()=>`조조의 '불' ${PP['曹操'].yy[1]}회는 불에 당한 장면이 섞인 숫자`});
 simplifyStage(5);
 bars($("#fire5"),top.map(x=>({label:PP[x.n].ko,v:x.v,c:fcol(PP[x.n].f)})),top[0].v,'회');
 const drawAsk=ask5Wire(L5,{ok:2,good:"조조는 불에 당하고 있습니다. 그래도 ‘불’ 글자가 함께 나와서 점수가 높아졌습니다.",bad:"원문에서 조조가 무엇을 하고 있는지 읽어 보시지요."},
  ()=>show('s5name',named("근거 확인","뜻밖의 숫자가 나왔다면, 그 숫자가 비롯된 기록을 직접 펼쳐 보시지요. 글자를 세는 방법은 '불을 지른 사람'과 '불에 당한 사람'을 구분하지 못했습니다.")));
 const open=()=>{setT("s5","victim");$("#open5").hidden=true;
  $("#txt5").innerHTML=e?`<p class="simple-note">${srcB('yy',`소설 ${e[0]}회`)} 조조와 '불'이 함께 나온 문단</p><blockquote class="evq">${hiFire(e[1])}</blockquote>${allParaLink('曹操','fire')}`:'';
  $("#ask5sec").hidden=false;drawAsk()};
 $("#open5").onclick=open;if(tk("s5","victim"))open();
};

/* ---------- stage 6: move a person, then change one assumption ---------- */
SIMPLE_TODO[5]="제갈량을 조조 편으로 옮긴 뒤, 바람에 관한 가정도 바꾸어 보시지요.";
ST[5].q="제갈량이 조조 편이었다면?";
RENDER[6]=()=>{
 const L=S.t.s6x=S.t.s6x||{who:"諸葛亮",act:"wei",lens:"yy",wind:1,wmode:"env",wb:10,runs:[]};
 const D=S.t.s6d=S.t.s6d||{};
 const r=roster();
 const zside=mut=>{if(!r.includes("諸葛亮"))return null;const f=mut&&mut["諸葛亮"]!==undefined?mut["諸葛亮"]:"shu";return f===null?null:f==="wei"?"wei":"ally"};
 const idx=(mut,wmode)=>{const s=fs("yy",S.w,r,mut),A=s.wu+s.shu,W=s.wei;let i=A+W?A/(A+W)*100:50;if(wmode==='env')i+=10;else{const z=zside(mut);if(z==='ally')i+=10;else if(z==='wei')i-=10}return Math.max(0,Math.min(100,Math.round(i)))};
 const vd=i=>i>=65?"연합군이 크게 앞섬":i>=45?"비슷함":"조조군이 앞섬";
 const meter=(i,label)=>`<div class="meter"><div class="meter-row"><span class="big num">${i}</span><span class="verdict">${vd(i)}</span></div><div class="track" aria-hidden="true"><i class="pin" style="left:calc(${i}% - 2px)"></i></div><div class="scale"><span>조조군 앞섬</span><span>비슷함</span><span>연합군 앞섬</span></div>${label?`<p class="simple-note">${label}</p>`:''}</div>`;
 const moved={"諸葛亮":"wei"};
 originalStageRenderer(6,[["s6","move","제갈량 옮기기"],["s6","wind","바람 생각 바꾸기"]],
  step(1,"지금 기록대로 계산하면","",`<section class="card pane">${meter(idx(null,'env'),"앞 순서에서 정한 명단과 점수로 계산한 '연합군이 앞서는 정도' (0~100)")}<button class="btn" id="move6">제갈량을 조조 편으로 옮기기</button><div id="mv6"></div></section>`)+
  `<div class="named-wrap" id="wind6sec" hidden>${step(2,"그런데 바람은 누가 불게 했을까요?","",`<section class="card pane"><div class="pick wide" id="wind6"><button data-v="env">바람은 환경 조건입니다</button><button data-v="zg">바람이 제갈량을 따라갑니다</button></div><div id="wr6"></div></section>`)}</div>`+
  reveal('s6name')+
  `<div class="named-wrap" id="s6pred" hidden></div>`,
  {q:"'제갈량이 조조 편이었다면 조조가 이겼다'고 말할 수 있을까요?",opts:["계산 결과만으로 조조가 이겼다고 말할 수 있습니다.","바람에 관한 가정에 따라 결과가 달라지므로 단정할 수 없습니다.","어떤 조건에서도 연합군이 이깁니다."],ok:1,
   good:"같은 실험이라도 어떤 가정을 하느냐에 따라 결과가 달라집니다. 가정 실험의 답은 '이렇게 가정하면 이렇다'로 말해야 합니다.",bad:"바람에 관한 두 가정에서 숫자가 어떻게 달랐는지 살펴보시지요.",
   ev:()=>`기록대로 ${idx(null,'env')} → 제갈량 이동(바람=날씨) ${idx(moved,'env')} · (바람=제갈량) ${idx(moved,'zg')}`});
 simplifyStage(6);
 const afterMove=()=>{
  Object.assign(L,{who:"諸葛亮",act:"wei",lens:"yy",wind:1});save();setT("s6","move");
  $("#move6").hidden=true;
  $("#mv6").innerHTML=`<p class="big-change"><b class="num">${idx(null,'env')}</b> → <b class="num">${idx(moved,'env')}</b></p>${meter(idx(moved,'env'),"제갈량의 점수가 조조군으로 옮겨 갔습니다. 바람은 그대로 연합군 편이라고 두었습니다.")}`;
  $("#wind6sec").hidden=false;drawWind();
 };
 const drawWind=()=>{$$("#wind6 button").forEach(b=>b.setAttribute('aria-pressed',String(D.w===b.dataset.v)));
  if(!D.w)return;L.wmode=D.w;save();
  const tried=new Set(D.tried||[]);tried.add(D.w);D.tried=[...tried];save();
  $("#wr6").innerHTML=D.w==='zg'?`${meter(idx(moved,'zg'),"제갈량이 바람을 부른다면, 바람도 조조군 편으로 붑니다.")}`:`${meter(idx(moved,'env'),"바람이 그냥 날씨라면, 제갈량이 옮겨 가도 바람은 그대로 연합군 편입니다.")}`;
  if(tried.size>=2){setT("s6","wind");
   show('s6name',named("가정 실험과 전제",`같은 '제갈량 이동'인데도 바람을 날씨로 보면 <b>${idx(moved,'env')}</b>, 제갈량이 불렀다고 보면 <b>${idx(moved,'zg')}</b>입니다. 결과는 어떤 가정을 하느냐에 달려 있습니다. 그래서 가정 실험의 답에는 항상 가정을 함께 적습니다.`)+
    `<details class="card pane step-more"><summary>다른 사람도 옮겨 보기</summary><div class="ctrls"><label class="field">인물<select id="who6">${r.filter(n=>PP[n].pa>=8).sort((a,b)=>PP[b].pa-PP[a].pa).map(n=>`<option value="${n}">${PP[n].ko} (${FN[PP[n].f]})</option>`).join('')}</select></label>${seg("to6",[["wei","조조군으로"],["ally","연합군으로"],["out","빼기"]],"wei","어디로")}</div><p class="simple-note" id="other6"></p></details>`);
   const other=()=>{const n=$("#who6").value,to=$$("#to6 button").find(b=>b.getAttribute('aria-pressed')==='true')?.dataset.v||'wei';const m={[n]:to==='out'?null:to==='ally'?(PP[n].f==='wei'?'wu':PP[n].f):'wei'};$("#other6").textContent=`${PP[n].ko}: ${idx(null,'env')} → ${idx(m,'env')} (바람=날씨)`};
   $("#who6").onchange=other;onSeg("to6",other);other();
   const pred=Number.isInteger(S.prediction)&&PREDICTIONS[S.prediction];
   const p=$("#s6pred");p.hidden=false;p.innerHTML=`<section class="prediction-review"><span class="journey-eyebrow">처음 예상과 비교</span><div class="prediction-comparison"><div><h3>처음 예상</h3><p data-original-prediction>${pred?esc(pred):'처음에 남긴 예상이 없습니다.'}</p></div><div><h3>계산 결과</h3><p>바람=날씨 ${idx(moved,'env')} (${vd(idx(moved,'env'))}) · 바람=제갈량 ${idx(moved,'zg')} (${vd(idx(moved,'zg'))})</p></div></div><label for="prediction-reflection">기록을 살핀 뒤 생각은 어떻게 달라지셨습니까? (선택)</label><textarea id="prediction-reflection" rows="3" maxlength="2000">${esc(S.reflection||'')}</textarea></section><details class="card pane step-more"><summary>더 살펴보기: 정사의 기록으로 보면 달라질까요?</summary><p>지금까지는 소설 『삼국지연의』의 기록으로 계산했습니다. 같은 기준으로 정사의 기록을 세면 무엇이 달라질지 함께 살펴보시지요.</p><a class="btn ghost" href="#compare">정사와 비교하기</a></details>`;
   $("#prediction-reflection").oninput=e=>{S.reflection=e.target.value;save()};
  }
 };
 $("#move6").onclick=afterMove;
 $("#wind6").addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;D.w=b.dataset.v;save();drawWind()});
 if(tk("s6","move"))afterMove();
};
