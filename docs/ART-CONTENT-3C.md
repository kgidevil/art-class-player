# ART CONTENT 3C — 승인 자료 등록 패키지

## 사용
3B의 staging 결과를 실제 검토한 담당자가 별도 로컬 approval.json을 작성한다. 생성 출처 확인, 수업 적합성, 권리/개인정보 검토, 사용자의 공개 공급 승인이 모두 실제로 확인된 항목만 넣는다. 예시 값은 승인 증거가 아니다.

```json
{
  "schema": 1,
  "items": [{
    "id": "<candidate id>",
    "sha256": "<candidate WebP SHA-256>",
    "title": "<확정 제목>",
    "tag": "<확정 태그>",
    "note": "<공개 가능한 시각 검토 메모>",
    "date": "2026-12-08",
    "approvalRef": "<실제 공개 승인 기록 참조>",
    "generationRef": "<실제 생성 출처 기록 참조>",
    "reviewer": "<실제 검토 담당자>",
    "publicationApproved": true,
    "visualReviewed": true,
    "rightsReviewed": true,
    "aiOriginConfirmed": true
  }]
}
```

위 true 값은 자동 작성하거나 추정하지 않는다. 입력 manifest는 로컬 보관한다. 도구는 선언의 형태와 파일 일치만 검증하며 사람의 권리 판단, 생성 출처, 승인 사실을 독립 증명하지 못한다.

```powershell
npm run content:register -- "D:\SAI\croquis-staging" "D:\SAI\approval.json" "D:\SAI\croquis-registration"
```

신규 출력 경로는 저장소와 staging 밖, 부모 디렉터리는 존재해야 한다. 모든 승인 항목을 먼저 검증하고 출력한다. 기존 catalog 및 Commons/생성 큐의 ID와 보유 해시 중복을 검사한다. 해시 없는 외부 항목의 바이트 중복 및 배치 간 유사도는 자동 확인하지 않는다. 기존 생성 큐 최대 500개, 카탈로그/큐 고유 ID 합계 최대 5000개, 패키지 128MiB 제한.

## 산출물 및 적용
- content/generated-assets/: 승인된 정확한 WebP 파일만
- content/generated.json: 기존 큐 보존 및 새 승인 항목 추가
- registration-manifest.json: 적용 전 큐 SHA-256, 새 큐 SHA-256, 카탈로그 버전, 파일별 SHA-256/ID. Git에 등록할 필요 없음.
- 로컬 approval.json, 원본/후보 파일, report.json은 공개 저장소에 올리지 않는다. 공개용 제목, 태그, 검토 메모에 개인정보가 없는지 별도로 확인한다.

적용은 승인된 별도 등록 작업 브랜치에서만 수행한다. 최신 원격 기준을 확인하고 큐 SHA-256 및 카탈로그 버전을 대조한 후 변경되었으면 패키지를 재생성한다. 승인된 파일만 복사하여 npm run content:check 및 테스트를 실행하고 작업 branch에 commit/push 및 Draft PR을 생성한다. 이 도구 자체는 git, push, merge, workflow dispatch, 배포, 큐 원본 수정, 실제 이미지 업로드를 수행하지 않는다. 출력 중 I/O 오류가 발생하면 불완전한 패키지를 사용하지 않는다. 3D에서 실제 10장 및 ChatGPT→등록 전달 실증을 한다.

3A/3B/3C 리뷰와 통합 승인, 새 앱 배포·기기 적용이 선행되어야 생성 항목을 main에 게시할 수 있다.

## 2026-12-09 운영 변경 — C13
승인 manifest의 approvalRef에는 사용자 상시 공급 승인 결정의 정확한 기록을 사용할 수 있다. 자료별 실제 생성 출처·시각·권리 검토와 바이트 일치는 여전히 필요하다. 매번 별도 사용자 승인서 작성이나 Gemini 검토는 필요하지 않다. 앱 및 검증 코드 변경은 별개 개발 업무다. 최초 호환 Pages 배포 성공 이후 기존 publisher를 통해 공급한다. Windows나 ZIP 조작을 사용자에게 요구하지 않는다.
