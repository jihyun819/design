# 🎭 Playwright E2E 테스트

관리자 페이지의 CRUD 동작을 검증하는 E2E 테스트입니다.

## 📋 테스트 목록

### 1. **admin-products.spec.ts** - 상품 관리
- ✅ 상품 목록 로드
- ✅ 상품 생성 다이얼로그 열기
- ✅ 새 상품 생성 (Create)
- ✅ 상품 수정 (Update)
- ✅ 상품 삭제 (Delete)
- ✅ 401 에러 검증

### 2. **admin-questions.spec.ts** - 질문 관리
- ✅ 질문 목록 로드
- ✅ 새 질문 생성 (Create)
- ✅ 질문 수정 (Update)
- ✅ 질문 삭제 (Delete)
- ✅ 401 에러 검증

### 3. **admin-blog.spec.ts** - 블로그 관리
- ✅ 블로그 목록 로드
- ✅ 작성 페이지 이동
- ✅ 새 글 작성 (Create)
- ✅ 글 수정 (Update)
- ✅ 글 삭제 (Delete)
- ✅ 401 에러 검증

## 🚀 실행 방법

### 1. 환경변수 설정
`.env.test` 파일에 관리자 계정 정보가 입력되어 있습니다:

```bash
ADMIN_USERNAME=admin
ADMIN_PASSWORD=1234
```

### 2. 개발 서버 실행
테스트 전에 개발 서버가 실행 중이어야 합니다:

```bash
npm run dev
```

(또는 playwright.config.ts의 webServer 설정으로 자동 시작됨)

### 3. 테스트 실행

#### 모든 테스트 실행 (헤드리스)
```bash
npm run test:e2e
```

#### UI 모드로 실행 (추천)
```bash
npm run test:e2e:ui
```

#### 디버그 모드로 실행
```bash
npm run test:e2e:debug
```

#### 특정 테스트만 실행
```bash
npx playwright test admin-products
npx playwright test admin-questions
npx playwright test admin-blog
```

### 4. 테스트 결과 확인
```bash
npm run test:e2e:report
```

## 🎯 테스트 시나리오

### 상품 관리 (/admin/products)
1. **목록 로드**: 페이지 진입 시 상품 목록 표시
2. **생성**: "상품 추가" → 폼 작성 → 저장 → 목록에 표시
3. **수정**: 기존 상품 선택 → 내용 수정 → 저장 → 변경 확인
4. **삭제**: 테스트 상품 선택 → 삭제 → 목록에서 제거 확인
5. **401 체크**: 모든 API 호출에서 401 에러 없음

### 질문 관리 (/admin/questions)
1. **목록 로드**: 페이지 진입 시 질문 목록 표시
2. **생성**: "질문 추가" → 질문 작성 → 타입 선택 → 저장
3. **수정**: 기존 질문 수정 → 저장 → 변경 확인
4. **삭제**: 테스트 질문 삭제 → 목록에서 제거
5. **401 체크**: 모든 API 호출에서 401 에러 없음

### 블로그 관리 (/admin/blog)
1. **목록 로드**: 페이지 진입 시 블로그 글 목록 표시
2. **작성 페이지 이동**: "새 글 작성" → /admin/blog/new
3. **생성**: 제목/본문 작성 → 발행 → 저장 → 목록 확인
4. **수정**: 기존 글 수정 → 저장 → 변경 확인
5. **삭제**: 테스트 글 삭제 → 목록에서 제거
6. **401 체크**: 모든 API 호출에서 401 에러 없음

## 🔍 검증 항목

### ✅ 기능 검증
- CRUD 동작 정상 작동
- 폼 입력 및 검증
- 다이얼로그/모달 동작
- 페이지 네비게이션

### ✅ 인증 검증
- **401 Unauthorized 에러 없음** (핵심!)
- `credentials: 'include'` 적용 확인
- 쿠키 전송 확인

### ✅ UI/UX 검증
- 버튼 클릭 가능
- 폼 제출 성공
- 성공/에러 메시지 표시
- 목록 갱신

## 📊 예상 결과

### ✅ 성공 시
```
  ✓ admin-products.spec.ts (6개 테스트 모두 통과)
  ✓ admin-questions.spec.ts (5개 테스트 모두 통과)
  ✓ admin-blog.spec.ts (6개 테스트 모두 통과)

  17개 테스트 모두 통과 ✅
  401 에러 0개 발견 ✅
```

### ❌ 실패 시 (401 에러 발생)
```
  ✗ should check for 401 errors in network
    ❌ 401 Unauthorized: /api/admin/products
    Expected: false
    Received: true
```

→ `adminApi` 사용 누락 또는 `credentials: 'include'` 미적용

## 🐛 트러블슈팅

### 로그인 실패
- `.env.test`에 올바른 관리자 아이디/비밀번호 확인
- 기본값: `ADMIN_USERNAME=admin`, `ADMIN_PASSWORD=1234`

### 401 에러 발생
- 모든 fetch 호출이 `adminApi`를 사용하는지 확인
- `credentials: 'include'`가 적용되었는지 확인
- 쿠키 path가 `/`인지 확인

### 테스트 타임아웃
- 네트워크가 느리면 `timeout` 값 증가
- `playwright.config.ts`에서 `timeout: 60000` 등으로 조정

### 요소를 찾을 수 없음
- UI 구조가 테스트와 다를 수 있음
- `data-testid` 속성 추가 권장
- Selector 수정 필요

## 📝 주의사항

⚠️ **실제 DB 데이터 수정**
- E2E 테스트는 실제 DB에 데이터를 생성/수정/삭제합니다
- 테스트 후 "E2E 테스트" 접두사가 붙은 데이터 정리 필요

⚠️ **개발 서버 필요**
- `npm run dev`로 개발 서버가 실행 중이어야 합니다
- 또는 playwright.config.ts의 webServer가 자동으로 시작합니다

⚠️ **순차 실행**
- 로그인 세션 공유를 위해 `workers: 1` 설정됨
- 병렬 실행 시 401 에러 발생 가능

## 🎉 성공 기준

✅ **401 Unauthorized 에러 0개**
✅ **모든 CRUD 동작 정상**
✅ **credentials: 'include' 적용 확인**

---

**테스트 성공 시 관리자 페이지 401 문제 완전 해결! 🎊**
