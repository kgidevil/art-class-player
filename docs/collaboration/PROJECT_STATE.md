# 프로젝트 현재 상태

기록일: 2026-11-30 KST. 정책 기준은 [AGENTS.md](../../AGENTS.md), 이번 실행 결과는 [0B 검증 보고서](reports/ART-COLLAB-0B-validation.md). 아래 커밋은 이 작업 시작 시 실제 fetch로 확인한 값이며 이후 작업은 다시 fetch해야 한다.

## 확인된 저장소 상태

| 항목 | 관찰 결과 |
| --- | --- |
| 프로젝트 / 개발사 | ART CLASS PLAYER / SAI COMPANY |
| 저장소 | https://github.com/kgidevil/art-class-player |
| 원래 작업공간 | `D:\codex\art-class-player` |
| 작업 전 로컬 main | `853aaa572149733b885e47533fdc42e94c0f72ac` (ART 4A) |
| fetch 후 원격 main | `ffebce3702de8eff224c1f059ff55acd8620eca1` (ART 5F 사용자 확인 기록) |
| 앞섬 / 뒤처짐 | 0 / 94 커밋. 사전 전달의 93개와 다름 |
| 추적 파일 변경 | staged/unstaged 모두 없음 |
| 미추적 파일 | 원래 작업공간의 `package-lock.json` 1개 |
| 동기화 | `git pull --ff-only origin main` 성공, 로컬 main = 위 원격 SHA |
| 작업 브랜치 | `art-collab-0b-foundation` |
| 작업 기준 SHA | `ffebce3702de8eff224c1f059ff55acd8620eca1` |
| 독립 Worktree | `D:\codex\art-class-player-worktrees\art-collab-0b-foundation` |
| 작성 AI / 독립 리뷰 | GPT/Codex / Gemini/Antigravity 대기 |

## lockfile과 사용자 파일

원격 main의 파일 목록과 접근 가능한 이력에서 package-lock.json 추적 기록이 없고, .gitignore에도 해당 파일 규칙이 없다. CI는 `npm ci` 대신 `npm install --no-audit --no-fund`를 사용한다. 이는 **현재 관찰된 운영 방식**이며 영구적으로 lockfile을 금지한다는 명시적 정책은 확인하지 못했다.

원격 파일과 미추적 lockfile의 충돌은 없었다. 추가 보호를 위해 다음 위치로 복사하고 원본/백업 SHA-256 일치를 확인했다. 원본은 원래 위치에 미추적으로 유지한다.

- 백업: `D:\codex\art-class-player-backups\art-collab-0b-20261130\package-lock.json`
- 기록: 같은 디렉터리의 `manifest.json`
- SHA-256: `69d2dcad210850d7932a4877259d0426fd7286debce1f74d691c640e3cb03134`

독립 Worktree의 CI 방식 의존성 설치도 별도의 package-lock.json을 생성한다. 이것은 오래된 사용자 lockfile의 대체본이 아니며, 이번 검증의 설치 산출물로 미추적 보존한다. 두 lockfile 모두 삭제·커밋·ignore 처리하지 않는다. 재현성 개선을 위한 추적 정책 변경은 별도 결정 대상이다.

원래 작업공간에 있던 ignored node_modules/dist는 이번 작업에서 재설치·재빌드하지 않았다. 그 dist가 최신 ART 5F라는 보장은 없다. 이번 검증은 독립 Worktree에서 설치·빌드한 산출물에만 해당한다.

## 앱 기준과 증거의 범위

- ART 5F 기능/디자인을 보존한다. package.json은 `1.0.0-rc.1`; 화면 단계와 패키지 버전을 구분한다.
- [ART-5F](../ART-5F.md)는 2026-11-29 KST 사용자 보고 iPad 9항목 통과와 당시 CI/Pages 성공을 기록한다. 이번 작업에서 그 실기기 테스트를 다시 수행한 것은 아니다.
- ART 5F 기록의 남은 gate: 오프라인 콜드 스타트와 자동 재생, 세션 복구, USB-C/HDMI 미러링, 실제 3시간 수업/화면 유지, 검증된 백업/복원.
- 과거 README/ROADMAP/ART 문서의 “pending”, “main remains” 등은 당시 상태다. 해당 문서의 구체적 과거 결과는 보존하고 현재 상태는 이 문서와 최신 검증 보고서로 판단한다.
- 0B는 앱 소스, 테스트, 의존성 선언, CI, 카탈로그, 데이터 형식을 변경하지 않는 문서 작업이다. 최종 차이 검증은 보고서에 기록한다.

## CI와 운영상 미해결 사항

[ci.yml](../../.github/workflows/ci.yml)은 PR에서 Linux build/unit/content/catalog/audit와 Windows build/Chromium 검증을 실행한다. Node major는 22다. deploy job은 main ref이고 PR 이벤트가 아닐 때 실행하므로 이번 작업 PR의 배포는 제외된다. main 통합 시 자동 Pages 배포가 가능하므로 C11의 승인 범위를 적용한다.

[content.yml](../../.github/workflows/content.yml)은 기존에 화요일 00:30 UTC(09:30 KST) 정기 발행, 수동 실행 및 특정 main 파일 변경 시 검증된 카탈로그를 **main에 직접 push**하도록 설정되어 있다. 이번 작업은 이를 실행·변경·비활성화하지 않는다. 모든 main 변경을 사전 승인으로 통제하려면 이 기존 자동 발행 경로를 별도 검토해야 한다. AI의 직접 push 권한으로 해석하지 않는다.

GitHub 보호 규칙, required reviews/checks 설정은 이번 작업에서 변경하지 않으며 강제 적용 여부를 인증하지 않는다. 문서상 승인 gate와 저장소 설정에 의한 강제 집행은 구분한다.

Antigravity의 설치 버전과 프로젝트 규칙 자동 로딩은 미확인이다. 공식 문서에 맞춘 참조 파일만 작성하며 실제 로딩 확인은 독립 리뷰 인계 항목이다.
