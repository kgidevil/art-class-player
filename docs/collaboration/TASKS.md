# 공동 작업 목록

정책은 [AGENTS.md](../../AGENTS.md), 배정·파일 점유 절차는 [PROTOCOL](PROTOCOL.md). 다음 후보는 Antigravity ART COLLAB 0A 분석에 대한 사용자 전달에서 가져왔다. 원본 분석 보고서는 이 저장소에서 확인하지 못했으며 **결함 확정·효과 입증·구현 승인 상태가 아니다**. 이번 0B에서는 후보 기능을 수정하지 않는다.

## 현재 작업

| ID | 상태 | 담당 AI | 독립 리뷰 AI | 브랜치 / 기준 |
| --- | --- | --- | --- | --- |
| ART COLLAB 0B | review / 독립 리뷰 대기 | GPT/Codex | Gemini/Antigravity (대기) | `art-collab-0b-foundation` / `ffebce3702de8eff224c1f059ff55acd8620eca1` |

- 범위: 기존 사용자 파일을 보존하는 main 동기화, 협업 문서, 검증 및 task branch push/검토용 PR.
- 제외: 앱 기능·디자인·포매팅·의존성·CI 변경, 성능 후보 구현, main push/merge, 배포.
- Worktree: `D:\codex\art-class-player-worktrees\art-collab-0b-foundation`.
- 실제 작성 파일: AGENTS.md, README.md, ROADMAP.md, GEMINI.md, .agents/rules/art-collaboration.md, docs/collaboration/의 이번 신규 문서. 기존 개발 기록과 앱 파일은 변경하지 않았다. 점유 해제와 다음 작성자의 등록 조건은 HANDOFF에 기록했다.
- 조정 담당자: 이번 작성은 GPT/Codex, 다음 단계는 Gemini/Antigravity 독립 리뷰. 구현 커밋 acac5a8과 [Draft PR #8](https://github.com/kgidevil/art-class-player/pull/8)을 참조한다. 검토 대상은 인계 갱신 커밋을 포함한 PR 최신 head다.
- 작업 head / PR / 최종 검증: [HANDOFF](HANDOFF.md), [검증 보고서](reports/ART-COLLAB-0B-validation.md). Issue는 아직 생성하지 않았으며, 이 작업은 사용자 요청과 PR로 추적한다.

## 미검증 개선 후보

아래 파일들은 조사 대상의 예시이며 **점유하거나 수정하도록 배정한 것이 아니다**. 착수 시 최신 기준 SHA와 범위를 새로 정한다. 담당자는 모두 미배정이며 작성 AI가 정해지면 상대 AI를 리뷰어로 지정한다.

| ID | 상태 | 후보와 조사 대상 | 다음 판단에 필요한 근거 |
| --- | --- | --- | --- |
| ART PERF 1A | candidate / 미검증 | 타이머 리렌더링 격리; ArtView 렌더링 최적화. App.tsx, ArtView.tsx, timer.ts 및 관련 테스트 조사 | 고정 사진/기기/수업 조건의 React 프로파일, commit 횟수·소요시간·프레임 지연. 100ms 타이머 갱신 존재만으로 병목을 단정하지 않음 |
| ART PERF 1B | candidate / 미검증 | 드로잉 성능 분석; lostpointercapture 획 유실 재현·개선 가능성; 이중 캔버스 구조 타당성. InkLayer.tsx, ink.ts, ArtView.tsx 조사 | 기기·입력 종류·이벤트 순서·정확한 재현 절차·획 수/렌더링 비용. 획 유실을 먼저 재현하고 단일/이중 캔버스의 메모리·정확도 비교 후 구조 결정 |
| ART PERF 1C | candidate / 미검증 | LessonPanel 시간 입력 오류 검증; 장시간 메모리 사용량; 3시간 연속 수업 안정성. LessonPanel.tsx, lesson.ts 및 세션/이미지 생명주기 조사 | 빈 값·0·음수·소수·큰 값·붙여넣기·locale 조건의 예상/실제 결과. 실제 3시간 메모리 추이·사진 수·해상도·타이머/복구 결과와 기기 로그 |
| ART RELEASE 1A | candidate / 실기기 검증 대기 | 오프라인 콜드 스타트, 세션 복구, HDMI 화면 미러링, 실제 3시간 수업, .saibackup 데이터 이전 | 사용자 기기/OS/빌드/프로젝터, 시나리오별 결과, 복원 전후 사진 수·원본 바이트·설정·기록 비교. 비공개 백업을 공개하지 않음 |

## 후보별 수용 기준 초안

- **1A:** 동일 조건의 전후 측정과 UI/타이머/이미지 적합 회귀 결과가 있어야 개선 효과를 판단한다. 효과가 없으면 최적화 불필요라는 결론도 허용한다.
- **1B:** 재현되지 않으면 “미재현”과 시도 조건을 남긴다. 개선 시 획 누락·중복·압력·지우개·undo/redo·pinch·사진 좌표 정합을 모두 확인한다. 이중 캔버스 도입은 미결정이다.
- **1C:** 오류가 확인되면 입력별 기대값을 합의한 뒤 별도 수정한다. 메모리 한계나 허용량을 측정 없이 임의 확정하지 않는다. 가속 시간 테스트는 실시간 3시간 검증을 대체하지 않는다.
- **RELEASE 1A:** [TEST_MATRIX](TEST_MATRIX.md)의 실기기 행과 [USER-GUIDE](../USER-GUIDE.md)를 기준으로 사용자 증거를 수집한다. PERF 1C와 같은 실험을 재사용하면 동일한 빌드/시나리오인지 명시한다.

실제 착수 시 PROTOCOL의 Issue 형식으로 후보를 scoped로 전환하고 파일 중복을 조정한다. 이 목록의 추가는 구현 착수나 릴리스 승인과 별개다.
