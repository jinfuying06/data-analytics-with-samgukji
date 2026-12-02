# 계책록 — 삼국지로 배우는 데이터 분석

삼국지 인물과 사건 데이터를 바탕으로 데이터 분석을 처음부터 배우고,
역사적 조건을 바꾸어 보는 What-if 실험을 할 수 있는 학습형 프로젝트입니다.

현재 공개 프로토타입의 범위는 **소설 『삼국지연의』 제43회~제50회 적벽대전**입니다.

## 구성

- `frontend/`: Next.js 기반 적벽대전 이야기·학습실·시뮬레이션 UI
- `backend/`: FastAPI 기반 인물·스토리·관계망 API
- `data/seed/red_cliff.db`: 적벽대전 8개 회차만 포함한 공개용 SQLite seed DB
- `scripts/build_red_cliff_seed.py`: 로컬 전체 DB에서 공개용 seed DB를 재생성하는 스크립트
- `docs/`: PRD, 데이터 구조, 픽셀 캐릭터 제작 규칙
- `prototype/game-demo/`: 새 본 화면으로 키우는 계책록 게임. 계산은 `core.js`, 배포 시 `dist/game/`에 함께 올라간다. 옮기는 계획은 `docs/MIGRATION_PLAN.md`
  - 전투는 `?b=<id>`로 고른다(적벽 `red-cliff`, 이릉 `yiling`). 전투 설정은 `data/curated/battles.json`, 화면 문구는 `prototype/game-demo/battles/<id>.js`. 새 전투를 넣는 방법은 `docs/BATTLE_CONTENT_FORMAT.md`
- `prototype/red-cliff-lab/`: 「삼국지로 배우는 데이터분석 — 적벽대전 편」 단일 HTML 학습 웹앱 (seed DB 기반 6단계 + What-if)

## 학습 웹앱 프로토타입 (적벽대전 편)

서버 없이 `prototype/red-cliff-lab/index.html`을 브라우저로 열면 된다.
소설 『삼국지연의』의 기록으로 인물 구성 → 등장 기록 → 비교 지표 → 계산 기준 점검 → 원문 근거 → What-if를 분석합니다.
처음 남긴 예상과 실험 결과를 비교하고, 정사는 실험 이후 선택형 확장 활동에서 대조합니다.
6단계를 마친 뒤에는 What-if 실험실에서 다른 질문(주유·황개, 바람, 화공, 정사 등)을 같은 계산으로 해 보거나 직접 만들 수 있습니다.
선정 기준을 바꾸면 명단·인원·등장 문단 합계·평균의 변화를 확인할 수 있습니다.
현재 UI/UX와 학습 흐름은 `docs/WHATIF_LEARNING_JOURNEY.md`를 참고하세요.
기본 데이터는 `data/seed/red_cliff.db`에서 추출하며, 비교 점수와 바람 보너스는 학습용 계산 규칙입니다. 설계와 지표 정의는 `docs/RED_CLIFF_LAB.md` 참고.

```sh
python scripts/build_red_cliff_lab_data.py   # seed DB → 학습 데이터
npm run build:standalone                   # 현재 UI + 기존 국기 내장 → index.html
npm run build                              # 정적 호스팅용 dist/
npm run build:next                         # Next.js 빌드 (최신 학습 화면 포함)
npm run dev                                # Next.js 개발 서버로 최신 화면 열기
```

## 빠른 시작

### 백엔드

```cmd
python -m venv .venv
.venv\Scripts\pip install -r backend\requirements.txt
.venv\Scripts\python -m uvicorn backend.main:app --reload --port 8000
```

기본 DB는 저장소에 포함된 `data/seed/red_cliff.db`입니다. 다른 DB를 사용하려면
`SAMGUKJI_DB_PATH` 환경 변수를 설정할 수 있습니다.

### 프런트엔드

```cmd
cd frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 공개 데이터 범위

seed DB에는 다음 데이터만 포함합니다.

- 소설 제43회~제50회
- 해당 범위 등장 인물 90명(게임은 이 전투에 참여하지 않은 2명을 뺀 88명), 문단 단위 등장 기록 792건 (`mentions`)
- 옛 형식의 인물·회차 등장 기록 186건 (`yeonui_mentions`, 2026-11 태깅 보완 이전 기준으로 남겨 둠)
- 위 범위 안에서 다시 계산한 인물 동시 등장 관계
- 해당 회차 및 인물에 대응하는 한국어 번역 데이터

전체 원문, 전체 가공 DB, 임시 수집 결과, 로컬 환경 변수와 인증 정보는
`.gitignore`로 제외합니다.

