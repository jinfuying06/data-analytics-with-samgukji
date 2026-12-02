# 게임 데모 대화창 초상화 제작 지시서

`prototype/game-demo` 전용 자산이다. 프로젝트 본 스프라이트 파이프라인(`frontend/public/sprites/red-cliff`, 로스터, 매니페스트)과 분리한다.

## 이번 실행에서 할 일

인물 **한 명**의 대화창용 상반신 초상화 PNG 한 장을 만든다. 대상 인물 id는 실행 명령에서 받는다.

- 저장: `prototype/game-demo/assets/portraits/<id>.png`
- 기록: `prototype/game-demo/assets/portraits/<id>.json` (아래 형식)
- 그 밖의 파일은 만들거나 고치지 않는다. 특히 `config/sprite-agent/*`, `frontend/public/sprites/*`, `docs/*`는 건드리지 않는다.
- 이미지 생성 도구를 쓸 수 없으면 대체 그림(직접 그린 도형, 다른 인물 복사 등)을 만들지 말고 중단 사유만 보고한다.

## 화풍 기준 v3 (2026-11-30 사용자 결정, 현재)

16비트 RPG 상반신 초상화로, 어른스러운 얼굴 비율에 굵은 짙은 외곽선과 2~3단 셀 명암을 쓴다. 24명과 기록관(`archivist.png`)까지 모두 이 화풍이다. Figma 파일 '계책록 초상화'의 '초상화 v3 — 어른 화풍' 페이지에 원본이 있다.

생성은 Figma `generate_image`, 모델 `gpt-image-2.5-flare`로 한다. 아래 프롬프트에서 `{세력색}`과 `Character:`만 인물마다 바꾼다. 세력색은 위 `deep crimson red`, 오 `royal blue and navy`, 촉 `forest green`, 원소군 `muted ochre yellow (dull, not bright gold, not olive green)`이다(2026-12-01 사용자 결정, 이전에는 자두색). 병사도 갑옷의 주된 색을 같은 세력색으로 맞추되, 테두리와 가죽은 다른 색으로 두어 한 색으로만 칠하지 않는다. 병사 4장은 `soldier-wei`(각진 투구·창), `soldier-shu`(두건·쇠뇌), `soldier-wu`(둥근 투구·밧줄·칼), `soldier-yuan`(뾰족한 투구·활)이다. 2026-12-02 사용자 요청으로 게임에서는 뺐고, 그림과 Figma 원본만 남겨 둔다.

```text
16-bit retro RPG pixel art bust portrait, about 64x64 pixel grid upscaled with crisp hard square pixels, no anti-aliasing, no gradients, no blur. Every shape has a thick dark charcoal (#1b1b1f) pixel outline. Cel shading: 2-3 flat tones per material with a few bright highlight pixels. Large slightly chibi head filling the frame, head and shoulders only, slight three-quarter view facing right. Expressive face: thick angular dark eyebrows, small dark eyes with a single white highlight pixel, simple shaded nose, warm peach skin with orange-brown shadow. Muted rich palette around 24 colors with {세력색} as the main clothing color, warm browns and gold accents.
Character: {인물, 나이, 머리 장식, 수염, 옷, 대표 소품, 표정}
Background: completely flat solid pure magenta #FF00FF, no shadow, no vignette. Do not use any magenta or pink on the character.
```

처리는 `python scripts/portrait_from_jpg.py <원본> <저장 경로> 64`로 한다. 32색 이하로 줄이면 어두운 모자 주름이 뭉개진다. 2026-12-01에 원소·허유(노랑), 제갈량(흰옷에 초록 띠와 깃), 조인(무늬 없는 붉은 방패, 푸른 기 없는 회색 갑옷), 사필(회색 옷, 어느 세력과도 겹치지 않게)을 같은 프롬프트 틀로 다시 생성했다(Figma 노드 23:2~23:6). 원소와 허유는 생성한 노랑이 선명해서 옷 색만 색상 44도로 맞추고 채도를 78%로 낮췄다. 장식에 글자처럼 보이는 무늬가 생기면 다시 만든다. 보라 옷 인물은 안쪽의 진한 자홍을 지우는 단계가 옷에 구멍을 낸다. 이때는 그 기준을 순수 자홍(자홍도 200 이상)으로 높여 처리한다. 상반신은 화면 아래 끝까지 이어지므로 아래 모서리는 불투명해도 된다.

## 화풍 기준 v2 (2026-11-27, 이전)

'세련된 일러스트'가 아니라 **농장 생활 RPG 대화창 초상화처럼 소박한 8비트**로 만든다(특정 게임의 그림을 따라 그리지 않는다). 기준 그림은 `assets/portraits/guan-yu.png`. 기록관(`archivist.png`)은 이전 화풍이다.

- 48×48 논리 픽셀 격자, 도트 하나가 크게 보임. 잔 도트·질감·그라데이션 금지
- 따뜻하고 소박한 색 16개 이하, 평면 채색에 1~2단계 명암, 짙은 갈색 1픽셀 외곽선
- 흰 점 하나가 있는 단순한 점 눈, 작은 붉은 볼, 둥근 SD 머리, 가슴 위 상반신, 오른쪽 3/4
- 손에 대표 소품 하나(인물마다 다르게)
- 최종 배경은 **투명**. 생성할 때는 배경을 순수 자홍색 `#FF00FF`로 받고 인물에는 자홍·분홍을 쓰지 않게 한 뒤, `python scripts/portrait_from_jpg.py <원본> <저장 경로> 16`으로 지운다. 남색 배경은 머리카락과 함께 지워지므로 쓰지 않는다. 무늬·체크무늬·글자·로고 금지

생성: Figma `generate_image`, 모델 `gpt-image-2.5-flare`(PNG로 나와 얼룩이 없다). 프롬프트 앞부분은 아래를 그대로 쓰고 `Subject:`만 인물마다 바꾼다.

```text
Very low-resolution cozy pixel-art character portrait, drawn on a tiny 48x48 pixel canvas and enlarged so every single pixel is a big visible square block (each pixel about 20 screen pixels wide). Cozy farming-life RPG dialogue portrait style: simple, soft and friendly, warm earthy limited palette of at most 16 colors, flat color areas with 1-2 simple shading steps, dark brown (not black) 1-pixel outline, simple dot-like eyes with one white highlight pixel, small rosy cheeks, slightly rounded chibi head, chest-up bust facing right in three-quarter view. No fine detail, no texture, no anti-aliasing, no gradients, no small pixels.
Subject: {인물, 얼굴, 머리 장식, 세력색 옷, 대표 소품}
Background: one flat solid pure magenta color #FF00FF, nothing else. Do not use magenta or pink anywhere on the character.
No text, no logo, no border, no checkerboard.
```

## 인물별 내용: 디자인 바이블

`config/sprite-agent/red-cliff-character-bible.json`에서 같은 id 항목을 읽고 따른다.

- `colorPlan`, `silhouette`, `signature`, `face`, `avoid`
- 세력색은 `factions`의 팔레트를 사용하고 머리·상체 두 구역 이상에서 반복한다. 위=적색·진홍, 오=남청·청색, 촉=녹색, 원소군=탁한 황토빛 노랑, 기타=독자색
- 바이블의 '초기 콘솔풍 전신·48×64' 규격은 전신 스프라이트용이므로, 이 초상화에서는 위 화풍 기준이 우선한다
- 특정 삼국지 게임·애니메이션의 디자인을 복제하지 않는다

## 출력 규격과 검수

- 512×512 PNG, 배경 투명(모서리 4곳 알파 0, 인물 안에 자홍 픽셀 0 — 스크립트가 출력한다). 화면에서는 대화창 얼굴 칸의 `#1B2530` 위에 놓인다
- 머리가 화면 높이의 45~60%, 머리 꼭대기와 소품이 잘리지 않음
- 96×96으로 줄였을 때 세력색과 대표 소품을 알아볼 수 있음
- 검수는 밝은 바탕과 `#1B2530` 바탕에 각각 얹어 직접 열어 보고(머리카락·외곽선이 지워지지 않았는지), 모서리 알파는 스크립트로 확인한다
- 게임에 보이게 하려면 `index.html`의 `PORTRAITS`에 `"한국어 이름": "<id>"`를 더한다

`<id>.json` 형식:

```json
{ "id": "zhuge-liang", "nameKo": "제갈량", "faction": "촉", "file": "zhuge-liang.png",
  "size": [512, 512], "background": "transparent", "status": "pass | fail",
  "notes": "세력색 배치, 소품, 바이블과 다른 점" }
```

최종 답변은 한국어로 status, 저장 경로, 검수 결과, 남은 문제를 짧게 보고한다.

## 도구 그림 (2026-12-01)

`assets/tools/*.png` 12장(붓 brush, 주판 abacus, 저울 scale, 체 sieve, 돋보기 lens, 부채 fan, 물시계 clock, 나눔 상자 box, 그물 net, 경계석 stone, 책갈피 bookmark, 책 book). 192×192, 투명 배경, 48색. Figma 파일 '계책록 초상화'의 노드 20:2에서 `generate_image`(`gpt-image-2.5-flare`)로 4×3 칸 한 장을 만들고 칸마다 잘랐다. 칸 가장자리에 걸친 픽셀이 없는지 확인하고, 도구에 맞춰 잘라 정사각형으로 맞춘 뒤 최근접 보간으로 줄인다. 화풍은 초상화 v3와 같다(16비트, 굵은 외곽선, 2~3단 셀 명암, 글자 없음).
