# ART COLLAB 0B — 실행 및 검증 보고서

- 작성: GPT/Codex, 2026-11-30 KST.
- 기준 / 테스트한 앱 소스 SHA: `ffebce3702de8eff224c1f059ff55acd8620eca1`.
- 브랜치: `art-collab-0b-foundation`. 테스트 중 변경은 미커밋 문서뿐이며 앱 소스는 위 기준과 같다.
- 원래 로컬 SHA: `853aaa572149733b885e47533fdc42e94c0f72ac`.
- Worktree: `D:\codex\art-class-player-worktrees\art-collab-0b-foundation`.
- 최종 PR head는 PR 메타데이터 및 완료 보고에서 확인한다. 이 문서가 자기 커밋 SHA를 포함한다고 주장하지 않는다.

## 저장소 동기화와 보존

git status, remote -v, log, branch -avv, worktree list, fetch origin을 실제 실행했다. origin은 `https://github.com/kgidevil/art-class-player.git`. fetch 전 origin/main도 오래된 853aaa5였고 fetch 후 ffebce3로 갱신됐다. rev-list 결과 ahead 0 / behind 94. 사용자 전달 93개와 차이가 확인됐다.

staged/unstaged 추적 파일 수정은 없었다. 미추적 package-lock.json은 원격 경로와 충돌하지 않았다. 외부 복사 백업 후 SHA-256 일치를 확인하고 merge-base 조상 검사 및 `git pull --ff-only origin main`을 실행해 main을 ffebce3로 갱신했다. 원본 lockfile은 그대로 유지됐고 원래 main에 작업 커밋을 추가하지 않았다. 강제 reset/clean/push나 사용자 파일 삭제는 수행하지 않았다.

원본과 백업 해시: `69d2dcad210850d7932a4877259d0426fd7286debce1f74d691c640e3cb03134`.
백업/manifest는 `D:\codex\art-class-player-backups\art-collab-0b-20261130`에 있다.

원격에서 lockfile 추적·ignore를 확인하지 못했고 CI는 npm install을 사용한다. 검증 Worktree에 새로 생성한 lockfile도 미추적으로 보존한다. 그 해시:
`50d700ea32cc53db96620d23173c3ccd8cd320ea167f0a2b8be19a062fcdb492`.
원래 사용자 lockfile을 덮어쓴 것이 아니다.

## 환경과 명령

Windows PowerShell, Git 2.55.0.windows.3. 기본 Node는 24.20.0이지만 실제 설치/아래 앱 검증은 `npm exec --yes --package=node@22 --call '<command>'`로 **Node 22.23.5**에서 수행했다. npm 11.19.0, TypeScript 5.8.3, Vite 6.4.6, React 19.3.1, Playwright 1.65.1, Chromium 159.0.8154.6 (revision 1255). CI도 Node major 22지만 npm/해석되는 의존성 버전까지 같다는 뜻은 아니다.

로컬 원본 로그(공개 GitHub에서는 접근 불가):
`D:\codex\art-class-player-backups\art-collab-0b-20261130\validation`.
명령별 .log와 results.json에 종료 코드와 offset이 포함된 시각을 기록했다.

| 검사 | 실제 내부 명령/방법 | 결과 |
| --- | --- | --- |
| 설치 | npm install --no-audit --no-fund | PASS, exit 0, 79 packages 설치 |
| TypeScript | node node_modules/typescript/bin/tsc -b --pretty false | PASS, exit 0 |
| 단위 | npm test | PASS, 23/23, 실패·skip 0, exit 0 |
| 콘텐츠 테스트 | npm run test:content | PASS, 6/6, 실패·skip 0, exit 0 |
| 카탈로그 | npm run content:check | PASS, v4 / 28 unique references / reviewed queue 2, exit 0 |
| PWA 빌드 | npm run build | PASS, tsc/Vite/PWA 생성, 8 precache assets, exit 0 |
| 보안 감사 | npm audit --audit-level=high --json | PASS, 보고된 취약점 전체 0, exit 0 |
| Chromium 최초 설치 | npm exec 내부의 npx playwright install chromium | FAIL, EUSAGE, exit 1; 아래 재시도로 해결 |
| Chromium 설치 재시도 | node node_modules/@playwright/test/cli.js install chromium | PASS, 같은 로컬 Playwright CLI 직접 호출, exit 0 |
| 브라우저 회귀 | npm run test:e2e -- --output=D:/codex/art-class-player-backups/art-collab-0b-20261130/validation/playwright-results --reporter=line | PASS, 22/22, 40.1초, exit 0. CI=true로 새 preview 서버 사용 |
| 문서·범위 검사 | 상대 링크·원문 보존·blob·diff·정책 대조 | PASS: 문서 13개, 상대 링크 62개, 기존 파일 64개 blob 동일, 기존 문서 3개 원문 유지, git diff --check 성공 |
| 원격 PR CI | 구현 커밋 acac5a84cadc00c6206a6641527ec48e04a731ce / run 46376750427 | PASS: build 및 windows-browser 성공; deploy skipped. 이후 문서 커밋은 PR Checks에서 별도 확인 |
| Gemini/Antigravity 독립 리뷰 | 상대 AI의 별도 리뷰 | NOT RUN |
| iPad/HDMI/실시간 3시간/실기기 백업 이전 | 사용자 장비 확인 | NOT RUN / PENDING USER |

npm 설치 중 esbuild postinstall의 allowScripts 미등록 경고가 있었지만 설치·실제 빌드가 성공했다. 권한 정책을 완화하거나 dependency를 수정하지 않았다. 브라우저의 NO_COLOR/FORCE_COLOR 경고는 출력 형식에 관한 것이며 22개 테스트 결과와 구분한다.

최초 Chromium 준비 실패는 npm exec 안에서 다시 npx를 호출한 환경의 인자 충돌로 관찰됐다. 같은 설치된 CLI를 Node로 직접 호출해 성공했으며 패키지·소스·테스트 수정은 없다. 실패 로그는 chromium-install.log, 성공 로그는 chromium-install-direct.log에 모두 보존한다. 완료되지 않은 최초 시도를 PASS로 바꾸지 않는다.

## 결과가 의미하는 범위

브라우저 검증은 데이터 보존/일시정지 복구, 오프라인 reload, 카탈로그, 수업 프로그램, 미술 도구/드로잉, 백업의 새 브라우저 컨텍스트 이전, UI/압력·제스처 합성 이벤트, ART 5F strip/popover 및 이미지 geometry를 포함한다. 실제 iPad Safari/Pencil/HDMI와 앱 완전 종료 후 콜드 스타트 또는 실제 3시간 수업을 인증하지 않는다.

카탈로그 검사는 로컬 구조·검토 메타데이터 검사이며 외부 원본 이미지의 현재 상태를 실시간 재검증한 것이 아니다. publish 명령과 content 발행 workflow는 실행하지 않았다. 보안 감사 결과는 이번 해석된 dependency tree와 실행 시점에 한정한다.

## 작성 범위 및 후속 확인

기존 문서 3개(AGENTS/README/ROADMAP)에 섹션만 추가한다. GEMINI, Antigravity 참조 규칙, 공동 개발 문서 6개와 reports 안내/이 보고서를 신규 작성한다. 앱 기능 개선 후보는 TASKS에만 기록한다.

문서 구조 검사 결과는 validation/docs-check.json에 기록했다. 작업 Worktree에서 `node D:/codex/art-class-player-backups/art-collab-0b-20261130/validation/verify-docs.mjs`로 재검사할 수 있고 `git diff --check ffebce3702de8eff224c1f059ff55acd8620eca1 HEAD`로 커밋 diff를 확인했다. 자체 의미 검토에서 C01–C12와 절차/상태/후보/인계의 충돌을 발견하지 못했다. 원문 유지와 과거 기록의 현재 승인 효력, 생성 lockfile의 구분, main 자동 배포 및 정기 발행의 한계를 대조했다. 이는 상대 AI의 독립 리뷰가 아니다. [Draft PR #8](https://github.com/kgidevil/art-class-player/pull/8)을 생성했고 [구현 커밋 CI](https://github.com/kgidevil/art-class-player/actions/runs/46376750427)의 build/windows-browser 성공 및 deploy skipped를 확인했다. 이 결과·인계 기록을 담는 후속 문서 커밋은 앱 소스를 바꾸지 않으며, 해당 최종 head의 CI는 PR Checks와 완료 보고에서 별도 확인한다. 문서 작성 종료와 점유 해제는 HANDOFF에 기록했다. 사용자 main 통합·배포 승인은 아직 없으며 이 보고서는 승인을 대신하지 않는다.
