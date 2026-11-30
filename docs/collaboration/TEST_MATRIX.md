# 검증 매트릭스

정책 기준: [AGENTS.md](../../AGENTS.md) C07–C11. 명령의 출처는 [package.json](../../package.json), [ci.yml](../../.github/workflows/ci.yml), [playwright.config.ts](../../playwright.config.ts). 이 문서는 재사용할 검증 계획이며 실제 0B 결과의 기준은 [검증 보고서](reports/ART-COLLAB-0B-validation.md)다.

결과 표기는 PASS(실행·기대 결과 충족), FAIL(실행·불일치), BLOCKED(환경/의존 조건으로 미완료), NOT RUN(미실행), PENDING USER(사용자 확인 대기)로 구분한다. N/A는 근거와 적용 여부 결정자를 기록하며 PASS로 집계하지 않는다.

## 자동 및 저장소 검사

Node.js 22와 별도 작업공간을 사용한다. CI는 현재 lockfile을 추적하지 않고 npm install을 수행하므로 실행마다 해석된 버전이 달라질 수 있다. Node/npm/Playwright 버전과 설치 lockfile 해시를 실행 보고에 남긴다.

| 검사 | 명령/방법 | 통과 조건·한계 |
| --- | --- | --- |
| 저장소 동기화 | status, remote -v, log, branch -avv, fetch origin, rev-parse, rev-list --left-right --count | 동기화 대상 main의 ahead/behind 0/0; 작업 브랜치 base/head를 별도 기록 |
| 사용자 파일 보존 | 외부 백업, Get-FileHash -Algorithm SHA256, 작업 전후 status | 원본과 백업/후속 원본 해시 일치; 예상하지 못한 변경 없음 |
| 설치 | `npm install --no-audit --no-fund` | 종료 코드 0; 새 lockfile은 원래 사용자 파일과 구분 |
| TypeScript | `node node_modules/typescript/bin/tsc -b --pretty false` | 종료 코드 0; build에도 tsc -b가 포함 |
| 단위 테스트 | `npm test` | 전부 통과, 실패/skip 수 기록; 3시간 시뮬레이션은 실기기 endurance 아님 |
| 콘텐츠 테스트 | `npm run test:content` | 라이선스·중복·해시 등 fixture 테스트 통과; 웹상의 현재 권리 상태 재검증 아님 |
| 카탈로그 | `npm run content:check` | 스키마와 검토 큐 검사 통과; 카탈로그 버전·개수 기록. 외부 이미지 실시간 재다운로드 아님 |
| PWA 빌드 | `npm run build` | TypeScript + Vite + build-pwa.mjs 모두 성공, dist/sw.js 및 아이콘 생성 |
| 보안 감사 | `npm audit --audit-level=high --json` | CI의 high gate 통과; 결과는 실행 시점/해석된 의존성에 한정 |
| Chromium 준비 | `npx playwright install chromium` | 설치 성공. npm exec 안에서 npx 인자가 충돌하면 동일 로컬 CLI `node node_modules/@playwright/test/cli.js install chromium` 사용 후 차이 기록 |
| 브라우저 회귀 | build 후 `npm run test:e2e` | 기존 전 케이스 통과. CI=true로 기존 서버 재사용을 차단; 포트 4173 점유 시 타인 서버를 종료하지 않고 원인 기록 |
| 소스 보존(0B) | 기준 SHA 대비 diff 및 모든 추적 파일 blob 비교 | 허용 문서 외 src/tests/e2e/public/content/scripts/package/config/workflow 변경 없음 |
| 문서 일관성 | git diff --check, 상대 링크/필수 파일/진입점 확인, 정책 수동 대조 | AGENTS 단일 기준, 후보의 미검증 표기, 사실/추정 구분, 상태·SHA·리뷰·승인 기록의 모순 없음 |
| 원격 PR CI | 해당 head의 Actions build/windows-browser job 확인 | 최신 검토 대상에 두 job 성공; deploy는 PR에서 skipped. 과거 CI를 현재 결과로 재사용하지 않음 |

출력 경로를 저장소 외부로 지정해도 테스트 내용은 유지한다. 실제 실행한 옵션과 재시도 이력은 보고서에 적는다. 테스트를 통과시키기 위한 임의 skip, assertion 제거, 소스 수정은 0B 범위에 포함하지 않는다.

## 사용자 실기기 검증

0B에서는 새로 수행하지 않는다. 문서 전용 변경의 실기기 재검증 적용 여부는 사용자 확인 대기이며, 아래 기존 출시 gate는 계속 열린다.

| 시나리오 | 확인할 내용 | 0B 상태 |
| --- | --- | --- |
| 오프라인 콜드 스타트 | 온라인 설치/캐시 완료 후 네트워크 차단·앱 완전 종료·재시작·사진과 자동 재생 | PENDING USER |
| 세션 복구 | 수업 중 앱/화면 전환과 종료 후 남은 시간·순서·일시정지 복구·기록 | PENDING USER |
| Pencil/회전 회귀 | 압력·펜 전용·손가락 제스처·undo/redo·portrait/landscape 좌표 정합 | 과거 부분 수용 기록 존재, 0B 재실행 NOT RUN |
| USB-C/HDMI | 실제 어댑터/프로젝터의 미러링·잘림·가독성·회전·케이블 재연결 | PENDING USER |
| 실시간 3시간 수업 | 시작/종료 시각, 전환 수, 휴식/드로잉/확대, 메모리·과열·화면 잠금·재시작 | PENDING USER |
| .saibackup 이전 | 대상 기기 기존 자료 별도 백업 후 검증·명시적 교체, 원본·사진 수·설정·기록 비교 | PENDING USER |

개인 데이터가 있는 화면·백업은 로컬 비공개 증거로 남기고 공개 보고서는 익명화한 결과만 담는다. 절차의 상세는 [USER-GUIDE](../USER-GUIDE.md)를 참고한다.
