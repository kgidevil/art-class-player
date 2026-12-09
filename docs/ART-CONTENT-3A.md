# ART CONTENT 3A — AI 생성 자료 공급 기반

## 범위
기존 ART 5F와 Wikimedia 공급을 유지한다. 생성 자료는 별도 승인 큐 content/generated.json으로 관리하고 동일 schema 1 카탈로그에 추가한다. 이번 PR에는 실제 생성 이미지 및 게시 항목이 없으며 catalog.json과 기존 approved.json은 변경하지 않는다.

## 생성 자료 계약
- kind: generated; id: ai-로 시작하는 기존 ID 규칙 내 고유 ID.
- author: SAI COMPANY · AI 생성; generator: ChatGPT; license: SAI-AI-GENERATED (출처 유형 표시용 내부 식별자이며 법적 라이선스, 독점 저작권 또는 CC0 선언이 아니다).
- publicationApproved: true는 공개 공급에 대한 실제 사용자 승인과 권리/개인정보 검토를 기록한 경우에만 설정한다. review에는 날짜, visual: true, 실제 검토 메모, 변환 결과 너비/높이를 기록한다. 타인 사진, 학생 자료, 개인 기록, 인증정보를 넣지 않는다.
- 실제 단일 프레임 WebP 파일을 content/generated-assets/<id>-<sha256>.webp에 저장한다. 동일 파일을 덮어쓰지 않는다. SHA-256은 배포용 WebP의 실제 바이트로 계산한다.
- source는 https://github.com/kgidevil/art-class-player/blob/main/ + 위 경로, image는 https://raw.githubusercontent.com/kgidevil/art-class-player/main/ + 위 경로이다. 정확한 URL만 허용하며 Commons용 검증을 우회하는 외부 URL은 허용하지 않는다.
- 기존 제한인 최대 25 MiB, 짧은 변 800px 이상, 긴 변 1200px 이상 및 sharp 디코딩 검사를 유지한다. 3B의 목표 용량과 유사 이미지 검사/자동 변환은 아직 구현하지 않았다. 사람이 구도와 유사도를 확인해야 한다.
- public/ 밖에 이미지 파일을 두어 Vite의 public 복사 및 PWA 전체 precache에 추가되지 않게 한다. 앱은 기존 원격 카탈로그와 IndexedDB 저장을 사용한다.
- SAI 제공 자료의 출처 표시는 AI 생성 및 최적화 이미지로 구분한다. 신규 생성 자료 다운로드 시 WebP MIME과 SHA-256을 확인한다. 저장 전 이미지 디코딩은 기존 App.tsx 경로를 사용한다. 기존 로컬 사진, 수업 기록, 백업 구조는 변경하지 않는다.

## 게시 순서와 제한
1. 3A Draft PR의 콘텐츠 테스트, 빌드, Windows browser CI, 독립 리뷰, 사용자 기기 검증 및 통합/배포 승인을 완료한다.
2. 생성 큐가 비어 있는 상태로 업데이트된 앱을 먼저 배포하고 실제 iPad에서 새 버전을 적용한다. **이전 버전의 앱은 혼합 카탈로그를 거부하므로 생성 항목을 먼저 발행하지 않는다.** 오래된 클라이언트는 기존 캐시를 사용하거나 갱신이 실패할 수 있다. 다중 버전 호환 카탈로그가 필요하면 별도 설계한다.
3. 3B/3C에서 파일 변환/등록 도구 및 공개 승인 증거를 준비하고 검토한다. 승인된 WebP와 큐를 별도 리뷰 PR로 올린다.
4. 실제 공개 승인과 배포 승인 후 main에 통합할 때 기존 content workflow가 파일과 카탈로그를 검증한다. workflow는 기존처럼 카탈로그만 main에 커밋한다. 생성 이미지 파일은 이미 승인된 PR로 main에 존재해야 한다. 검증/배포/다운로드 확인 전 완료라고 하지 않는다.
5. 실제 이미지 전송, GitHub raw CORS/MIME, iPad 저장 및 오프라인 재생, 반복 자동 공급은 후속 실증 사항이다. 자동화는 현재 변경하지 않는다.
6. 카탈로그 제한 5000개, 브라우저 저장 공간 및 백업 제한(512MiB)을 고려해 누적 자료 관리 정책을 후속 결정한다.

## 검증
npm run test:content, npm run content:check, npm run build, npm test, npm run test:e2e, npm audit --audit-level=high. 생성 fixture 검증은 WebP 원본 형식/크기/해시/공개 승인/URL/중복 오류를 검사한다. UI와 다운로드의 실제 브라우저 및 iPad 검증은 별도로 기록한다.

## 2026-12-09 운영 변경 — C13
이 문서의 개별 승인·교차 검토·실기기 선행 조건은 최초 설계 당시의 기록이다. 사용자 결정에 따라 공개 교육용 콘텐츠-only 작업은 AGENTS.md C13 상시 승인으로 진행한다. 최초 호환 앱 배포 성공을 확인한 뒤 콘텐츠를 발행하고 첫 iPad 적용/다운로드/오프라인 검증 결과는 별도로 기록한다. 이후 자료 추가마다 앱 업데이트나 사용자 승인·교차 검토를 요구하지 않는다. 실제 출처, 시각 적합성, 개인정보, 해시, 디코딩, 중복 검증은 유지한다.
