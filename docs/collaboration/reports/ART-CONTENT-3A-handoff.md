# ART CONTENT 3A — 인계 (2026-12-08 KST)

Issue: #10. Base: dfc424a25b914cdb8df60831386905d0cb03b875. Branch: art-content-3a-generated. 작성 GPT/Codex, 독립 리뷰 Gemini/Antigravity 대기.
작업은 GitHub connector로 독립 원격 브랜치에서 수행했다. Windows 작업공간에 접근하지 않았고 container git ls-remote는 DNS 오류로 실패했다. 로컬 빌드/테스트 및 실제 iPad 검증 미수행. 원격 PR CI 결과 별도 확인 필요. main, 기존 catalog/approved queue 및 앱 데이터는 수정하지 않았다. 신규 생성 큐는 비어 있다. 구체적 스키마와 배포 순서는 docs/ART-CONTENT-3A.md를 확인한다. 최초 제안과 달리 PWA 전체 precache를 피하기 위해 content/generated-assets/를 사용한다.
작성 파일: scripts/content-core.mjs, scripts/publish-content.mjs, scripts/check-content.mjs, tests/content.test.mjs, src/catalog.ts, src/Library.tsx, content/generated.json, .github/workflows/content.yml, docs/ART-CONTENT-3A.md 및 본 인계 보고서.
후속 검토: 정확한 PR head에서 Commons 회귀, generated 큐 검증, 클라이언트 hash/MIME/URL 및 백업 호환성, 원격 raw CORS, 전체 precache 제외, 오래된 앱과 새 카탈로그의 배포 순서를 검토한다. 실제 이미지 공급은 아직 검증하지 않았고 별도 등록 단계이다. 작성 파일 점유 해제는 Issue에 기록한다. 공용 HANDOFF/TASKS는 조정 점유 확인 전 수정하지 않고 본 작업별 보고서 및 Issue로 인계한다. main 통합/배포/발행은 별도 사용자 승인 및 독립 리뷰 이후에만 진행한다.

## 3A-1 빌드 오류 수정 (2026-12-08 KST)
- 이전 head 2c168cd2a38b363ce25204e0588ffab76aaf6986, CI [48081342002](https://github.com/kgidevil/art-class-player/actions/runs/48081342002): Linux build 및 Windows build 모두 실패. 로그에서 src/catalog.ts(18,149) TS2532, (18,175) TS2339 확인. 단위/콘텐츠/카탈로그/audit/브라우저 테스트는 skipped, deploy skipped.
- 원인: 선택 필드가 추가된 CatalogItem의 전체 keyof로 필수 문자열 필드에 접근하여 undefined/boolean/object까지 추론됨.
- 수정 커밋 78e2b2611676709ec972e836cb7b6464135b23c7: 필수 문자열 키 배열을 as const로 좁히고 실제 문자열 확인 후 trim().length 검사. 수정 diff는 src/catalog.ts 한 줄, 기존 검증 완화 없음. 이번 문서 변경과 분리된 구현 SHA.
- 새로운 CI 결과 미확인; 로컬 Windows 및 실제 iPad 테스트 미실행. 다음은 최신 PR head CI, Gemini 독립 리뷰, 이후 3B 착수. main/카탈로그/생성 이미지 게시 변경 없음.
