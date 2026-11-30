# 공동 개발 절차

정책 기준: [AGENTS.md](../../AGENTS.md)의 C01–C12. 이 문서는 실행 순서와 기록 형식만 정의합니다. 현재 상태는 [PROJECT_STATE](PROJECT_STATE.md), 작업 배정은 [TASKS](TASKS.md), 전달은 [HANDOFF](HANDOFF.md), 검증 항목은 [TEST_MATRIX](TEST_MATRIX.md), 결정 이력은 [DECISIONS](DECISIONS.md)에서 관리합니다.

## 1. 작업 시작

1. main 작업공간에서 status/remote/log/branch/worktree 목록을 읽고 fetch한다. staged/unstaged/untracked 파일과 상위 개발 지침을 확인한다.
2. origin/main의 전체 SHA를 기록하고 C02 문서 및 해당 ART 개발 기록을 읽는다. 원격이 바뀌었으면 기존 기준을 최신이라고 쓰지 않는다.
3. TASKS 또는 연결된 Issue에 작업 ID, 담당 AI, 상대 AI 리뷰어, 파일 범위, 기준 SHA와 검증 계획을 등록한다.
4. 다른 진행 작업의 파일 점유를 확인한 뒤 전용 Worktree를 만든다. 아래 경로와 브랜치는 예시이며 기존 경로/브랜치가 있으면 재사용하거나 덮어쓰지 말고 상태부터 확인한다.

```powershell
git -C D:/codex/art-class-player status --short --branch
git -C D:/codex/art-class-player remote -v
git -C D:/codex/art-class-player fetch origin
git -C D:/codex/art-class-player branch -avv
git -C D:/codex/art-class-player log -5 --oneline origin/main
git -C D:/codex/art-class-player rev-parse origin/main
git -C D:/codex/art-class-player worktree list
# 기록한 base SHA를 사용하고, 새 경로/브랜치인지 먼저 확인한다.
git -C D:/codex/art-class-player worktree add -b <task-branch> <new-worktree-path> <base-sha>
```

main을 동기화해야 할 때에만 C06의 백업·충돌·추적 파일 검사와 `git merge-base --is-ancestor HEAD origin/main` 성공을 확인한 뒤 `git pull --ff-only origin main`을 실행한다. 작업 브랜치에서 이 명령을 무조건 실행하지 않는다. 분기된 작업 브랜치의 갱신은 변경을 보존하고 담당자와 통합 방식을 먼저 정한다.

## 2. 파일 점유와 상태 전이

`candidate → scoped → in-progress → review → device-validation → awaiting-approval → integrated`. 중단 원인이 있으면 `blocked`와 원인을 기록하며 테스트 실패는 review/blocked에서 해결한다. 문서 전용 작업의 device-validation 적용 여부는 C10에 따라 기록한다.

- GitHub Issue를 사용하는 작업은 **Issue 본문을 현재 배정과 점유의 기준**으로, TASKS를 색인으로 사용한다. Issue가 없으면 사용자가 보는 작업 배정 기록과 TASKS를 함께 확인한다.
- 담당자는 파일 목록과 예상 종료/인계 시점을 명시한다. 기존 점유자가 해제를 기록하거나 사용자/조정 담당자가 충돌 없는 배정을 확인하기 전에는 겹치는 파일을 수정하지 않는다. 단순히 댓글을 먼저 달았다고 잠금이 보장되지는 않는다.
- TASKS/HANDOFF/PROJECT_STATE/DECISIONS 같은 공용 문서는 해당 시점의 조정 담당자 한 명만 갱신한다. 다른 AI는 자기 작업의 reports 파일 또는 PR 리뷰로 변경안을 전달한다.
- 독립 리뷰어는 저자의 Worktree를 수정하지 않고 별도 detached Worktree에서 정확한 PR head를 읽는다. 수정이 필요하면 작성자에게 반환하거나 별도 작업으로 배정한다.
- 작업 종료 시 파일 점유를 해제하고 후속 작성자를 기록한다. 진행 중인 상대 작업의 브랜치/Worktree는 삭제하거나 정리하지 않는다.

## 3. GitHub Issues

후보는 TASKS에 먼저 기록한다. 실제 착수 범위가 정해지면 제목을 `[ART PERF 1A] 타이머와 ArtView 측정`처럼 정하고 아래 본문을 사용한다. AI는 GitHub 사용자가 아닐 수 있으므로 assignee는 실제 계정만 지정하고 **담당 AI와 리뷰 AI는 본문**에 적는다. 존재하지 않는 계정이나 라벨을 만들지 않는다.

```markdown
작업 ID / 상태:
담당 AI / 조정 담당자 / 독립 리뷰 AI:
확인한 사실과 근거:
가설 또는 미검증 후보:
목표 / 제외 범위:
기준 origin/main SHA / 확인 시각(KST):
작업 브랜치 / Worktree / 현재 head:
허용 파일 / 다른 작업과의 중복 확인 / 점유 상태:
검증 계획 / 수용 기준:
관련 PR / 보고서 / 인계:
```

후보 등록만으로 결함을 확정하거나 구현 승인을 간주하지 않는다. Issue가 없는 후보도 TASKS의 ID로 추적한다.

## 4. 작성·검증·PR

범위 내 변경 후 이유와 수정 파일을 기록하고 TEST_MATRIX의 명령을 실행한다. 설치 산출물, 비공개 데이터, 원본 백업을 stage하지 않는다. 명시적인 경로로 stage하고 staged diff를 검토한다. push 직전 fetch와 기준 비교를 반복하며 원격 main이 전진했으면 차이와 재검증 필요성을 기록한다.

PR은 task branch → main, 초기는 Draft로 만든다. 일반 push로 해당 task branch만 전송한다. 자동 merge를 켜지 않는다. 실패가 있으면 Draft에서 실패 내용을 공개하고 통합을 보류한다.

```markdown
## 문제와 결과
작업 ID / 관련 Issue:
무엇이 달라지며 왜 필요한가:

## 범위
기준 main SHA / 검증 대상 head:
변경 파일 / 제외 범위 / 데이터·UI 영향:

## 검증
명령 / 환경 / 실제 결과 / 보고서:
실패·미실행·제약:
실기기 사용자 결과 또는 적용 여부 대기:

## 리뷰와 승인
작성 AI / 독립 리뷰 AI / 리뷰 SHA / 미해결 지적:
main 통합 승인: 대기
배포 승인: 대기 (현재 main CI는 Pages 자동 배포)
HANDOFF:
```

PR 안의 마지막 문서 커밋이 자신의 SHA를 본문에 담을 수는 없으므로, 검증 대상 SHA와 이후 문서 전용 변경을 구분하고 최종 PR head는 GitHub 메타데이터/최종 보고에 기록한다.

## 5. 독립 리뷰·사용자 검증·종료

상대 AI는 정확한 head에 대해 요구사항 충족, 소스 diff 범위, 데이터 보존, 테스트 근거, 문서 충돌, 미검증 주장과 남은 release gate를 확인한다. 결과는 `reports/<task-id>-<ai>-review.md` 또는 PR Review에 기록한다. 같은 계정에서 GitHub의 자기 PR 승인 제한이 있으면 저자와 AI가 구분된 리뷰 증거를 남기고, 계정 제한을 우회하거나 승인 완료로 꾸미지 않는다.

사용자에게 검토 가능한 PR, 실기기 검증 대상, 미해결 사항을 제시한다. 통합/배포 승인 여부는 PR/인계에 승인자·시각·SHA·범위와 함께 남긴다. 현재 CI에서 main 통합은 배포를 유발하므로 C11을 적용한다. 기존 content 발행 workflow의 별도 운영 위험은 PROJECT_STATE에 기록되어 있다.

종료 때 HANDOFF와 TASKS를 갱신한다. 승인 전 완료의 의미는 문서·코드 작성 및 검증·리뷰 준비까지이며, integrated나 released로 표시하지 않는다.

## Antigravity 진입점

[Google 공식 Rules 문서](https://antigravity.google/docs/rules/)를 2026-11-30 KST에 확인했다. 현재 문서의 프로젝트 경로 `.agents/rules/*.md`와 `trigger: always_on` 형식에 맞춰 얇은 참조 파일을 둔다. 기존 정책을 복제하지 않는다. 설치된 Antigravity의 버전과 실제 규칙 로딩은 아직 검사하지 않았으며, 인계받는 AI가 확인한다.
