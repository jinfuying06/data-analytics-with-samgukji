import {readFileSync,writeFileSync,mkdirSync,rmSync,cpSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('../',import.meta.url)));
const run=(command,args)=>{const r=spawnSync(command,args,{stdio:'inherit'});if(r.status!==0)process.exit(r.status??1)};
run('python',['scripts/build_red_cliff_lab_data.py']);
const base='prototype/red-cliff-lab/src/';
let head=readFileSync(base+'00-head.html','utf8');
const svgAt=head.indexOf('\n<svg');const symbols=head.slice(svgAt);head=head.slice(0,svgAt).replace(/<meta name="claude:viewport-fit-sides"[^>]*>/,'');
head+=readFileSync(base+'10-styles-course.html','utf8')+readFileSync(base+'11-styles-stages.html','utf8')+readFileSync(base+'12-styles-journey.html','utf8')+readFileSync(base+'13-styles-simple.html','utf8')+readFileSync(base+'14-styles-cinema.html','utf8')+readFileSync(base+'15-styles-lab.html','utf8');
const markup=readFileSync(base+'20-markup.html','utf8');
const app=readFileSync(base+'40-app.js','utf8');
const scripts=[readFileSync(base+'30-data.js','utf8'),app,readFileSync(base+'70-learning-journey.js','utf8'),readFileSync(base+'80-simplify.js','utf8'),readFileSync(base+'50-fx.js','utf8'),readFileSync(base+'85-cinema.js','utf8'),readFileSync(base+'90-whatif-lab.js','utf8'),readFileSync(base+'92-scenario-stages.js','utf8'),readFileSync(base+'94-levels.js','utf8'),readFileSync(base+'96-level-paths.js','utf8'),readFileSync(base+'98-report.js','utf8'),readFileSync(base+'60-intro.js','utf8'),`route();intro();`].join('\n');
const html=`<!doctype html>\n<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><meta name="description" content="소설 『삼국지연의』의 기록으로 배우는 데이터 분석: 명단, 평균, 지표, 민감도, 출처 검증, What-if 실험.">${head}</head><body>${symbols}${markup}<script>${scripts}</script></body></html>`;
rmSync('dist',{recursive:true,force:true});mkdirSync('dist',{recursive:true});// GitHub Pages 프로젝트 사이트는 /<저장소명>/ 아래에서 열리므로 dist에는 상대 경로를 쓴다. Next가 쓰는 frontend/public/learning은 절대 경로를 유지한다.
writeFileSync('dist/index.html',html.replaceAll("url('/images/","url('images/").replaceAll('"/sprites/factions/','"sprites/factions/'));
cpSync('frontend/public/sprites/factions','dist/sprites/factions',{recursive:true});
cpSync('frontend/public/images','dist/images',{recursive:true});
// 새 본 화면(계책록 게임)을 /game/에 함께 배포한다. 기존 화면은 갈아타기 전까지 루트에 둔다.
const game='prototype/game-demo/';
mkdirSync('dist/game/assets',{recursive:true});
writeFileSync('dist/game/index.html',readFileSync(game+'index.html','utf8')
  .replace('"../red-cliff-lab/src/30-data.js"','"data.js"')
  .replace('"../../frontend/public/sprites/factions/"','"../sprites/factions/"')
  .replace('"../../frontend/public/learning/index.html"','"../"'));
cpSync(base+'30-data.js','dist/game/data.js');
cpSync(game+'core.js','dist/game/core.js');
cpSync(game+'battles','dist/game/battles',{recursive:true});
cpSync(game+'assets/portraits','dist/game/assets/portraits',{recursive:true});
cpSync(game+'assets/tools','dist/game/assets/tools',{recursive:true});
mkdirSync('frontend/public/learning',{recursive:true});
writeFileSync('frontend/public/learning/index.html',html);
console.log('Built latest GitHub six-stage app from 5113da1, from canonical source, with shared Next.js and static entry points.');
