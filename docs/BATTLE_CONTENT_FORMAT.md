# 전투 콘텐츠 형식

계책록 게임(`prototype/game-demo/index.html`)은 엔진이고, 전투마다 두 가지를 더한다.

1. **전투 설정**: `data/curated/battles.json`의 항목 하나. 계산에 쓰는 값이다.
2. **전투 내용**: `prototype/game-demo/battles/<id>.js`. 화면 문구, 인물 카드, 임무마다 주목할 인물과 지표가 들어간다.

데이터 파일 `prototype/game-demo/battles/<id>-data.js`는 `scripts/build_red_cliff_lab_data.py --battle <id>`가 만든다. 직접 쓰지 않는다.

## 1. 전투 설정 (battles.json)

| 키 | 뜻 |
|---|---|
| `id`, `name`, `year` | 식별자, 한국어 이름, 연도 |
| `chapters` | `[첫 회, 끝 회]` |
| `indicators` | `{키: {ko, chars}}`. 순서가 DB 행 `yy` 배열의 순서다 |
| `score` 고르는 규칙 | **불(火燒焚)·계책(計謀策)은 모든 전투 공통**, 나머지 1개만 그 전투 고유(적벽: 배, 이릉: 진영). 결과를 알고 지표를 고르는 문제를 줄이고 전투끼리 견줄 수 있게 한다 |
| `winner` | 연의에서 실제로 이긴 편(`a`/`b`). 보고서의 '지표 타당도'가 기록 점수와 견준다 |
| `score` | 점수에 쓰는 지표 키들. 2~3개 (민감도 칸 수는 6^n−1) |
| `sides.a`, `sides.b` | `{name, short, factions}`. 지수는 '편 a가 앞서는 정도'(0~100) |
| `dead` | 연의 이야기에서 이 전투 전에 이미 죽은 인물. 사망 연도로 자동 계산하지 않는다 |
| `faction` | 이 전투에서의 소속 보정 `{인물: 세력}`. 보통은 필요 없다: 전투 당시 소속은 `data/curated/인물_소속이력.json`에서 그 전투에 처음 나온 회차의 소속으로 자동으로 정해진다. 이력으로 정할 수 없는 예외만 적는다 |
| `leave_out` | 이름만 나오고 참여하지 않은 인물 |
| `bonus` | `{indicator, points, person, side}`. **점수 지표와 겹치지 않는 그 전투의 결정적 조건**(적벽: 동남풍, 이릉: 숲속 진영)이고 points는 10으로 통일한다. 임무 6의 두 가정 중 하나. `env`면 보너스는 `side` 편에, 그 밖에는 `person`이 속한 편에 붙는다(명단에서 빠지면 보너스 없음) |
| `evidence_people` | 원문 전체 목록을 실을 인물 (파일 크기 때문에 제한) |

모든 등장 인물은 `faction` 보정 뒤 두 편 중 한쪽 세력이거나 `leave_out`이어야 한다. 아니면 데이터 스크립트가 멈춘다.

세력은 `wei`·`wu`·`shu` 밖에 그 전투만의 세력을 둘 수 있다(관도의 원소 편 `yuan`). 새 세력을 쓰면 엔진(`index.html`)에 이름(`FN`), 색(`--<세력>`), 깃발(그림이 없으면 `FLAG_TXT`의 한글 한 글자), 병사 그림(`assets/portraits/soldier-<세력>.png`)을 더한다. 테스트가 두 편의 세력마다 이름, 색, 병사 그림이 있는지 확인한다. 회차가 둘뿐인 전투(관도 30~31회)는 명단 기준 '3회 이상'을 보여 주지 않는다.

## 2. 전투 내용 (battles/<id>.js)

`window.CONTENT = {...}`. 문구는 `docs/COPY_STYLE.md`를 따른다. 인물은 키를 한자 이름으로 쓰고, 화면에 보일 이름(`vs`, `say[0]`)은 한국어로 쓴다.

```js
window.CONTENT = {
  id: "red-cliff",
  saveKey: "gyechaek-zg",                    // localStorage 키
  mission: "만약 제갈량이 조조의 편이었다면?",
  chaptersLabel: "『삼국지연의』 43–50회",
  rule: { min: 1 },                        // 선택. 명단 기본 기준(기본 2회 이상). 명단 임무가 없는 전투는 이 기준으로 센다
  story: "프롤로그 요약 한 문단",
  storyNote: "『삼국지연의』 제43–50회의 이야기를 학습을 위해 요약했습니다.",
  vs: { a: ["손권", "유비"], b: ["조조"] },  // 프롤로그 대결 화면에 띄울 이름 패
  move: { label: "이야기 속 제갈량", from: "손권·유비 연합군", to: "조조군" },
  predictions: ["…", "…", "…"],           // 처음 짐작 3개
  stages: [ /* 전투마다 3~6개. 활동과 순서를 전투에 맞게 고른다 */ {
    act: "roster",   // roster·average·weights·sensitivity·source·whatif·timeline·network·classify
    tool: "brush",   // 완료하면 얻는 도구(엔진 TOOLS, assets/tools/<키>.png). 한 전투 안에서 겹치지 않게
    short: "임무 목록에 보일 짧은 이름",
    q: "임무 제목(질문)",
    concept: ["분석 개념 이름", "설명"],
    why: "이 임무가 마지막 실험과 어떻게 이어지는지",
    say: ["말하는 사람(한국어)", "소속", "한자 한 글자", "대사"],
    check: { q, opts: [3개], ok: 정답 번호, good: "맞을 때 설명", bad: "틀릴 때 힌트" }
                                           // good·bad 대신 why: [보기마다 설명]도 됨. say에 기록관은 쓰지 않는다
  }],
  q1: {
    title: "활동 1 제목",
    cards: [ /* 4장 */ {
      n: "曹操", fact: "카드에 보일 사실",
      ok: 1 | 0 | null,          // 1=넣기가 정답, 0=빼기가 정답, null=어느 쪽도 됨
      sets: { min: 1 } | { dead: 0 } | null,   // 넣었을 때 명단 기준이 이렇게 바뀜
      say: ["뺐을 때 피드백", "넣었을 때 피드백"]
    }],
    named: "'분석 대상 정하기' 상자 설명"
  },
  q2: { faction: "shu", named: "…" },               // 평균의 함정을 볼 세력
  q3: { example: "周瑜", named: "…" },              // 지표 예시 인물
  q4: { named: "…" },
  q5: { indicator: "fire", person: "曹操", note: "막대 아래 질문", askTitle: "…",
        ask: { opts: [3개], ok, good, bad }, named: "…",
        ev: "{n}의 '{ind}' {v}회는 …" },        // 완료 창에 남는 기록. n=인물, ind=지표, v=횟수
  q6: { mover: "諸葛亮", to: "wei" | null,          // null이면 명단에서 빼기
        moveButton: "제갈량을 조조 편으로 옮기기", tokenLabel: "제갈량",
        did: "제갈량을 옮기고",              // 결과 줄 이름: "제갈량을 옮기고, " + design.envShort
        baseNote: "보너스 설명(명단·점수 설명은 엔진이 붙임)",
        movedNote: "옮긴 뒤 설명", askTitle: "두 번째 가정을 묻는 제목",
        env: { label: "보너스는 환경 조건이라는 보기", note: "…" },
        follow: { label: "보너스가 그 사람을 따라간다는 보기", note: "…" },
        named: "{e}{ve}{z}{vz}를 쓰는 결론 문장",  // {base}{e}{z}는 "조조군 32 : 68 연합군" 꼴로 들어간다. ve/vz: 판정
        ev: "기록대로 {base} → … {e} · … {z}"      // 완료 창에 남는 기록
  },
  report: { interpret: "{moved}…{ve}…{vz}… 해석 문장",
            movedLean: "옮기면(빼면) 지수가 내려갈 때 {moved} 자리에 들어갈 말" }
};
```

`q1`~`q5`는 그 활동(roster·average·weights·sensitivity·source)을 쓰는 전투에만 적는다. `weights`는 `q5`가 없으면 `q3.indicator`가 필요하다. `q6`과 `design`은 모든 전투에 있어야 한다.

판정 문구는 엔진이 `sides.a.short`, `sides.b.short`로 만든다. 두 편에 같은 기준을 쓴다(앞선 편의 몫이 57 이하 '비슷함', 58~64 '○○이 앞섬', 65 이상 '○○이 크게 앞섬'). 화면 문구에 '지수'라는 말이나 어느 편인지 모를 숫자 하나를 쓰지 않는다(테스트가 확인).
- `q5.evidAt`: 원문 문단을 EVID_ALL[person][indicator]의 몇 번째로 보여 줄지(선택). 없으면 그 지표가 나온 가장 짧은 번역 문단(EVID).

## 3. 추가 질문 (`CONTENT.requests`)

임무를 모두 마치면 질문 사다리에서 열린다. 종류는 `type: "compare"`(적벽 '정사로 센다면?') 하나다. 마치면 얻는 도구는 `tool`에 적는다.

- `unlock`: 새로운 질문이 열릴 때 나오는 인물 대사 배열 `[[이름, 세력·직함, (쓰지 않음), 대사], …]`. 추가 질문이나 설계가 있으면 필수(테스트).
- `guessPeople`: 짐작 후보(한자 이름). `cards`: 원문 카드 `{src, who, say, ko, zh?}`. 정사 문장은 `jeongsa_sentences`에서 찾은 원문과 직접 한 번역을 적는다.
- `check`: `{q, opts, ok, why[보기마다 설명]}`. 정답을 고른 뒤에도 다른 보기를 눌러 이유를 볼 수 있다.
- `conclusion`: `{who}{a}{b}{lens}` 자리표시. `who`는 연의 쪽 몫이 가장 크게 늘어난 사람.
- 숫자: 연의 비중은 학습자 명단 안의 등장 문단 비중, 정사 비중은 같은 명단의 정사 문장 비중(`JEONGSA` = [본문, 주석]). '가장 크게 다른 사람' 질문은 0.1%p 안의 동점을 모두 정답으로 받는다(적벽: 조조와 손권이 12.2%p로 같음).

## 4. 가정 설계 (`CONTENT.design`, ★★★)

`{title, q, intro:[화자,소속,한자,대사], condTitle, env, follow, envShort, followShort, limit}`. `env`/`follow`는 보너스 조건의 두 보기(엔진의 `allyIndex` env/zg), `*Short`는 문장 속에 들어갈 짧은 꼴("바람을 날씨로 볼 때"), `limit`은 결론에 고를 수 있는 한계 문장. 후보 인물은 지금 명단에서 점수가 높은 12명을 엔진이 고른다.

## 5. 고유 활동 (본 임무)

짐작 질문과 결과, `named: [이름, 설명]`, 완료 창에 남는 `ev`를 함께 적는다. 확인 문제는 `stages[].check`에 둔다.

- **`CONTENT.classify`** (`act: "classify"`, 이릉): `{line, person, indicator, keep, cats, cards:[{ch, zh, ko, ans:[정답 키...], why}], others:{인물: 고친 수}, othersNote, ev, named}`. 카드 수는 그 인물의 그 지표 문단 수와 같아야 한다. 모두 알맞게 나눠야 결과가 열리고, 나눈 숫자로 뒤 임무를 계산한다. `ev` 자리표시: `{mine}{other}{before}{after}`.
- **`CONTENT.timeline`** (`act: "timeline"`, 관도·오장원): `{guessOpts, words:{guess, find, cut, early, late, split, pre, post, before, after, note}, cards:[{n, from, at:[회, 문단], why} | {n, drop: true, at, why}], ev, named}`. `from` 카드(관도)는 넘어간 첫 문단을 찾아 문단 수로 견주고, 뒤 임무의 점수도 나눠 센다. 자리표시 `{a0}{b0}{a1}{b1}{d0}{d1}`(a·b 편의 문단 수와 차이, 0은 나누기 전). `drop` 카드(오장원)는 그 문단 뒤를 빼고 두 진영의 몫으로 견준다. 자리표시 `{before}{after}{dropped}`. 인물은 battles.json의 `timeline`에 있어야 한다(`PARAS`).
- **`CONTENT.network`** (`act: "network"`, 번성): `{guessQ, guessOpts, cats, cards:[{n, ans, fact, why, hint}], ev, named}`. battles.json의 `network` 인물과 함께 나온 횟수(`TIES`)를 선 굵기로 그린다. `cats`의 첫 키가 '그 인물의 편'이다. 자리표시: `{top5}{ally5}{allyNames}`와 `cats`의 키.

새 전투는 `BATTLE_LIST`(index.html)에 일어난 해 순서로 넣고 `n`(임무 수)과 `x`(추가 질문 수)를 내용 파일과 맞춘다.

