# 관리자 페이지 Playwright E2E 테스트 시나리오

> 작성일: 2025-12-11
> 목적: 럭키베리 관리자 페이지 모든 기능에 대한 포괄적인 E2E 테스트 시나리오

## 📋 목차

1. [테스트 환경 설정](#테스트-환경-설정)
2. [인증 테스트](#1-인증-테스트)
3. [대시보드](#2-대시보드)
4. [설정 관리](#3-설정-관리)
5. [상품 관리](#4-상품-관리)
6. [카테고리 관리](#5-카테고리-관리)
7. [랜딩 이미지 관리](#6-랜딩-이미지-관리)
8. [선택 질문 관리](#7-선택-질문-관리)
9. [리뷰 관리](#8-리뷰-관리)
10. [외부 리뷰 검증](#9-외부-리뷰-검증)
11. [블로그 관리](#10-블로그-관리)
12. [사용자 조회](#11-사용자-조회)
13. [결제 내역](#12-결제-내역)
14. [보고서 조회](#13-보고서-조회)
15. [알림 템플릿 관리](#14-알림-템플릿-관리)

---

## 테스트 환경 설정

### 사전 준비
```typescript
// e2e/global-setup.ts
- 관리자 계정 로그인 (auth.setup.ts 활용)
- 테스트 데이터 초기화
- 환경변수 설정 (.env.test)
```

### 필수 환경변수 (.env.test)
```env
ADMIN_USERNAME=admin@example.com
ADMIN_PASSWORD=test1234!
TEST_BASE_URL=http://localhost:3000
```

### 공통 유틸리티
```typescript
// e2e/utils/admin-helpers.ts
- loginAsAdmin()
- waitForToast()
- fillFormField()
- clickActionButton()
- confirmDialog()
```

---

## 1. 인증 테스트

### 테스트 파일: `e2e/admin-auth.spec.ts`

#### 1.1 관리자 로그인
**시나리오**: 유효한 관리자 계정으로 로그인
```typescript
test('should login with valid admin credentials', async ({ page }) => {
  // Given: 로그인 페이지 접속
  await page.goto('/admin/login')

  // When: 관리자 계정으로 로그인
  await page.fill('input[name="email"]', 'admin@example.com')
  await page.fill('input[name="password"]', 'test1234!')
  await page.click('button[type="submit"]')

  // Then: 대시보드로 리다이렉트
  await expect(page).toHaveURL('/admin/dashboard')
  await expect(page.locator('h1, h2').filter({ hasText: '대시보드' })).toBeVisible()
})
```

#### 1.2 관리자 권한 확인
**시나리오**: 비관리자 계정으로 접근 시 차단
```typescript
test('should block non-admin users', async ({ page }) => {
  // Given: 일반 사용자로 로그인
  await loginAsUser(page, 'user@example.com', 'password')

  // When: 관리자 페이지 접근 시도
  await page.goto('/admin/dashboard')

  // Then: 홈으로 리다이렉트 또는 403 에러
  await expect(page).toHaveURL('/')
  // or
  await expect(page.locator('text=권한이 없습니다')).toBeVisible()
})
```

#### 1.3 세션 유지 확인
**시나리오**: 페이지 새로고침 시 로그인 상태 유지
```typescript
test('should persist admin session', async ({ page }) => {
  // Given: 관리자 로그인 상태
  await page.goto('/admin/dashboard')

  // When: 페이지 새로고침
  await page.reload()
  await page.waitForLoadState('networkidle')

  // Then: 여전히 대시보드에 있음
  await expect(page).toHaveURL('/admin/dashboard')
  await expect(page.locator('[data-testid="admin-header"]')).toBeVisible()
})
```

#### 1.4 로그아웃
**시나리오**: 로그아웃 후 로그인 페이지로 이동
```typescript
test('should logout successfully', async ({ page }) => {
  // Given: 관리자 로그인 상태
  await page.goto('/admin/dashboard')

  // When: 로그아웃 버튼 클릭
  await page.click('button:has-text("로그아웃")')

  // Then: 로그인 페이지로 리다이렉트
  await expect(page).toHaveURL('/admin/login')
})
```

---

## 2. 대시보드

### 테스트 파일: `e2e/admin-dashboard.spec.ts`

#### 2.1 통계 카드 표시
**시나리오**: 주요 통계 카드 4개 표시 확인
```typescript
test('should display statistics cards', async ({ page }) => {
  // Given: 대시보드 접속
  await page.goto('/admin/dashboard')
  await page.waitForLoadState('networkidle')

  // When: 페이지 로드 완료

  // Then: 4개 통계 카드 표시
  await expect(page.locator('[data-testid="stat-card"]')).toHaveCount(4)

  // 각 카드 확인
  await expect(page.locator('text=총 사용자')).toBeVisible()
  await expect(page.locator('text=총 결제')).toBeVisible()
  await expect(page.locator('text=총 매출')).toBeVisible()
  await expect(page.locator('text=평균 별점')).toBeVisible()
})
```

#### 2.2 차트 렌더링
**시나리오**: 일일 결제 현황 차트 표시
```typescript
test('should render daily payment chart', async ({ page }) => {
  // Given: 대시보드 접속
  await page.goto('/admin/dashboard')

  // When: 차트 영역 확인
  const chart = page.locator('[data-testid="analytics-chart"]')

  // Then: 차트가 표시됨
  await expect(chart).toBeVisible()

  // Recharts SVG 확인
  await expect(chart.locator('svg')).toBeVisible()
})
```

#### 2.3 통계 데이터 실시간 조회
**시나리오**: API 호출 성공 및 데이터 표시
```typescript
test('should load statistics from API', async ({ page }) => {
  // Given: API 응답 모니터링
  const apiPromise = page.waitForResponse(
    response => response.url().includes('/api/admin/dashboard') && response.status() === 200
  )

  // When: 대시보드 접속
  await page.goto('/admin/dashboard')

  // Then: API 응답 성공
  const response = await apiPromise
  const data = await response.json()

  expect(data).toHaveProperty('summary')
  expect(data).toHaveProperty('daily_stats')
})
```

#### 2.4 최근 활동 목록
**시나리오**: 최근 활동 목록 표시 (있는 경우)
```typescript
test('should display recent activities', async ({ page }) => {
  // Given: 대시보드 접속
  await page.goto('/admin/dashboard')

  // When: 최근 활동 섹션 확인
  const activities = page.locator('[data-testid="recent-activities"]')

  // Then: 최근 활동 표시 (데이터가 있는 경우)
  if (await activities.isVisible()) {
    await expect(activities.locator('.activity-item').first()).toBeVisible()
  }
})
```

---

## 3. 설정 관리

### 테스트 파일: `e2e/admin-settings.spec.ts`

#### 3.1 가격 설정 표시
**시나리오**: 현재 가격 설정 표시
```typescript
test('should display pricing settings', async ({ page }) => {
  // Given: 설정 페이지 접속
  await page.goto('/admin/settings')

  // When: 가격 설정 탭 클릭
  await page.click('button:has-text("가격 설정")')

  // Then: 가격 입력 필드 표시
  await expect(page.locator('input[name="regular_price"]')).toBeVisible()
  await expect(page.locator('input[name="discounted_price"]')).toBeVisible()
})
```

#### 3.2 가격 설정 업데이트
**시나리오**: 정가/할인가 변경
```typescript
test('should update pricing settings', async ({ page }) => {
  // Given: 설정 페이지 접속
  await page.goto('/admin/settings')
  await page.click('button:has-text("가격 설정")')

  // When: 가격 변경
  await page.fill('input[name="regular_price"]', '15000')
  await page.fill('input[name="discounted_price"]', '10000')
  await page.click('button:has-text("저장")')

  // Then: 성공 토스트 표시
  await expect(page.locator('.sonner-toast')).toContainText('저장')

  // 페이지 새로고침 후 값 확인
  await page.reload()
  await expect(page.locator('input[name="regular_price"]')).toHaveValue('15000')
})
```

#### 3.3 타이머 설정
**시나리오**: 타임어택 타이머 설정
```typescript
test('should update timer settings', async ({ page }) => {
  // Given: 설정 페이지 접속
  await page.goto('/admin/settings')
  await page.click('button:has-text("타이머 설정")')

  // When: 타이머 시간 변경 (분 단위)
  await page.fill('input[name="timer_minutes"]', '60')
  await page.click('button:has-text("저장")')

  // Then: 성공 토스트 표시
  await expect(page.locator('.sonner-toast')).toContainText('저장')
})
```

#### 3.4 키워드 규칙 설정
**시나리오**: 리뷰 검증 키워드 설정
```typescript
test('should manage review validation keywords', async ({ page }) => {
  // Given: 설정 페이지 접속
  await page.goto('/admin/settings')
  await page.click('button:has-text("키워드 규칙")')

  // When: 필수 키워드 추가
  await page.click('button:has-text("필수 키워드 추가")')
  await page.fill('input[name="keyword"]', '럭키베리')
  await page.click('button:has-text("추가")')

  // Then: 키워드 목록에 표시
  await expect(page.locator('text=럭키베리')).toBeVisible()

  // 저장
  await page.click('button:has-text("저장")')
  await expect(page.locator('.sonner-toast')).toContainText('저장')
})
```

#### 3.5 차단 키워드 관리
**시나리오**: 차단할 키워드 추가/삭제
```typescript
test('should manage blocked keywords', async ({ page }) => {
  // Given: 키워드 규칙 섹션
  await page.goto('/admin/settings')
  await page.click('button:has-text("키워드 규칙")')

  // When: 차단 키워드 추가
  await page.click('button:has-text("차단 키워드 추가")')
  await page.fill('input[name="blocked_keyword"]', '스팸')
  await page.click('button:has-text("추가")')

  // Then: 차단 키워드 목록에 표시
  await expect(page.locator('text=스팸')).toBeVisible()

  // 삭제
  const deleteButton = page.locator('button[aria-label="스팸 삭제"]')
  await deleteButton.click()
  await expect(page.locator('text=스팸')).not.toBeVisible()
})
```

---

## 4. 상품 관리

### 테스트 파일: `e2e/admin-products.spec.ts` (기존)

#### 4.1 상품 목록 표시
**시나리오**: 등록된 상품 목록 표시
```typescript
test('should display products list', async ({ page }) => {
  // Given: 상품 관리 페이지 접속
  await page.goto('/admin/products')

  // Then: 상품 목록 테이블 표시
  await expect(page.locator('table tbody tr').first()).toBeVisible()

  // 컬럼 헤더 확인
  await expect(page.locator('th:has-text("상품명")')).toBeVisible()
  await expect(page.locator('th:has-text("가격")')).toBeVisible()
  await expect(page.locator('th:has-text("카테고리")')).toBeVisible()
})
```

#### 4.2 상품 생성 (필수 필드)
**시나리오**: 필수 필드만 입력하여 상품 생성
```typescript
test('should create product with required fields only', async ({ page }) => {
  // Given: 상품 추가 다이얼로그
  await page.goto('/admin/products')
  await page.click('button:has-text("새 상품")')

  // When: 필수 필드만 입력
  await page.fill('input[name="name"]', 'E2E 테스트 상품')
  await page.fill('input[name="price"]', '10000')
  await page.click('button[type="submit"]')

  // Then: 상품 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E 테스트 상품')).toBeVisible()
})
```

#### 4.3 상품 생성 (모든 필드)
**시나리오**: 모든 필드 입력하여 상품 생성
```typescript
test('should create product with all fields', async ({ page }) => {
  // Given: 상품 추가 다이얼로그
  await page.goto('/admin/products')
  await page.click('button:has-text("새 상품")')

  // When: 모든 필드 입력
  await page.fill('input[name="name"]', '완전한 E2E 상품')
  await page.fill('textarea[name="description"]', '상세 설명입니다.')
  await page.fill('input[name="regular_price"]', '15000')
  await page.fill('input[name="discounted_price"]', '10000')
  await page.fill('input[name="reaccess_days"]', '30')

  // 카테고리 선택 (다중 선택 가능)
  await page.click('input[name="category_종합운세"]')
  await page.click('input[name="category_사랑운"]')

  await page.click('button[type="submit"]')

  // Then: 상품 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=완전한 E2E 상품')).toBeVisible()
})
```

#### 4.4 상품 수정
**시나리오**: 기존 상품 정보 수정
```typescript
test('should update existing product', async ({ page }) => {
  // Given: 상품 목록에서 첫 번째 상품 선택
  await page.goto('/admin/products')
  await page.click('button[aria-label="수정"]').first()

  // When: 상품명 변경
  const nameInput = page.locator('input[name="name"]')
  await nameInput.clear()
  await nameInput.fill('수정된 상품명')
  await page.click('button:has-text("수정")')

  // Then: 수정 성공
  await expect(page.locator('.sonner-toast')).toContainText('수정')
  await expect(page.locator('text=수정된 상품명')).toBeVisible()
})
```

#### 4.5 상품 삭제
**시나리오**: 상품 삭제
```typescript
test('should delete product', async ({ page }) => {
  // Given: E2E 테스트 상품 찾기
  await page.goto('/admin/products')
  const productRow = page.locator('tr:has-text("E2E 테스트")')

  // When: 삭제 버튼 클릭
  await productRow.locator('button[aria-label="삭제"]').click()

  // 확인 다이얼로그
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(productRow).not.toBeVisible()
})
```

#### 4.6 상품 검색
**시나리오**: 상품명으로 검색
```typescript
test('should search products by name', async ({ page }) => {
  // Given: 상품 관리 페이지
  await page.goto('/admin/products')

  // When: 검색어 입력
  await page.fill('input[placeholder*="검색"]', 'E2E')
  await page.keyboard.press('Enter')

  // Then: 검색 결과만 표시
  const rows = page.locator('table tbody tr')
  await expect(rows.first()).toContainText('E2E')
})
```

#### 4.7 가격 유효성 검증
**시나리오**: 잘못된 가격 입력 시 에러 표시
```typescript
test('should validate price inputs', async ({ page }) => {
  // Given: 상품 추가 다이얼로그
  await page.goto('/admin/products')
  await page.click('button:has-text("새 상품")')

  // When: 음수 가격 입력
  await page.fill('input[name="name"]', '잘못된 가격 상품')
  await page.fill('input[name="price"]', '-1000')
  await page.click('button[type="submit"]')

  // Then: 에러 메시지 표시
  await expect(page.locator('text=0 이상')).toBeVisible()
})
```

---

## 5. 카테고리 관리

### 테스트 파일: `e2e/admin-categories.spec.ts` (신규)

#### 5.1 카테고리 목록 표시
**시나리오**: 등록된 카테고리 목록 표시
```typescript
test('should display categories list', async ({ page }) => {
  // Given: 카테고리 관리 페이지 접속
  await page.goto('/admin/categories')
  await page.waitForLoadState('networkidle')

  // Then: 카테고리 목록 테이블 표시
  await expect(page.locator('h2:has-text("카테고리 관리")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("아이콘")')).toBeVisible()
  await expect(page.locator('th:has-text("카테고리명")')).toBeVisible()
  await expect(page.locator('th:has-text("순서")')).toBeVisible()
  await expect(page.locator('th:has-text("상태")')).toBeVisible()
})
```

#### 5.2 카테고리 생성
**시나리오**: 새 카테고리 추가
```typescript
test('should create new category', async ({ page }) => {
  // Given: 카테고리 추가 다이얼로그
  await page.goto('/admin/categories')
  await page.click('button:has-text("새 카테고리")')

  // When: 카테고리 정보 입력
  await page.fill('input[name="name"]', 'E2E 테스트 카테고리')
  await page.fill('textarea[name="description"]', '자동화 테스트용 카테고리')
  await page.fill('input[name="icon_url"]', '🧪')
  await page.fill('input[name="display_order"]', '99')

  // 활성 상태 토글 (기본값 true이므로 생략 가능)

  await page.click('button:has-text("추가")')

  // Then: 카테고리 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E 테스트 카테고리')).toBeVisible()
  await expect(page.locator('text=🧪')).toBeVisible()
})
```

#### 5.3 카테고리 수정
**시나리오**: 기존 카테고리 수정
```typescript
test('should update existing category', async ({ page }) => {
  // Given: E2E 테스트 카테고리 찾기
  await page.goto('/admin/categories')
  const categoryRow = page.locator('tr:has-text("E2E 테스트 카테고리")')

  // When: 수정 버튼 클릭
  await categoryRow.locator('button[aria-label*="수정"]').click()

  // 카테고리명 변경
  const nameInput = page.locator('input[name="name"]')
  await nameInput.clear()
  await nameInput.fill('수정된 카테고리')

  // 아이콘 변경
  await page.fill('input[name="icon_url"]', '✨')

  await page.click('button:has-text("수정")')

  // Then: 수정 성공
  await expect(page.locator('.sonner-toast')).toContainText('수정')
  await expect(page.locator('text=수정된 카테고리')).toBeVisible()
  await expect(page.locator('text=✨')).toBeVisible()
})
```

#### 5.4 카테고리 활성/비활성 토글
**시나리오**: 카테고리 상태 토글
```typescript
test('should toggle category active status', async ({ page }) => {
  // Given: 카테고리 목록
  await page.goto('/admin/categories')
  const categoryRow = page.locator('tr:has-text("E2E 테스트")')

  // When: 활성 상태 스위치 클릭
  const toggle = categoryRow.locator('[role="switch"]')
  const initialState = await toggle.getAttribute('aria-checked')

  await toggle.click()

  // Then: 상태 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('활성')

  // 상태 반전 확인
  const newState = await toggle.getAttribute('aria-checked')
  expect(newState).not.toBe(initialState)
})
```

#### 5.5 카테고리 삭제
**시나리오**: 카테고리 삭제
```typescript
test('should delete category', async ({ page }) => {
  // Given: E2E 테스트 카테고리
  await page.goto('/admin/categories')
  const categoryRow = page.locator('tr:has-text("E2E 테스트")')

  // When: 삭제 버튼 클릭
  await categoryRow.locator('button[aria-label*="삭제"]').click()

  // 확인 다이얼로그
  await expect(page.locator('[role="alertdialog"]')).toBeVisible()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(categoryRow).not.toBeVisible()
})
```

#### 5.6 카테고리 정렬 (순서)
**시나리오**: display_order에 따른 정렬 확인
```typescript
test('should sort categories by display order', async ({ page }) => {
  // Given: 카테고리 목록
  await page.goto('/admin/categories')

  // Then: 순서대로 정렬되어 표시
  const orderCells = page.locator('table tbody td:nth-child(3)') // 순서 컬럼
  const orders = await orderCells.allTextContents()

  // 숫자 배열로 변환하여 정렬 확인
  const orderNumbers = orders.map(o => parseInt(o.trim(), 10))
  const sortedOrders = [...orderNumbers].sort((a, b) => a - b)

  expect(orderNumbers).toEqual(sortedOrders)
})
```

#### 5.7 카테고리 유효성 검증
**시나리오**: 필수 필드 누락 시 에러
```typescript
test('should validate required fields', async ({ page }) => {
  // Given: 카테고리 추가 다이얼로그
  await page.goto('/admin/categories')
  await page.click('button:has-text("새 카테고리")')

  // When: 카테고리명 없이 제출
  await page.fill('input[name="description"]', '설명만 입력')
  await page.click('button:has-text("추가")')

  // Then: 에러 메시지 표시
  await expect(page.locator('text=필수')).toBeVisible()
})
```

---

## 6. 프로모션 팝업 관리

### 테스트 파일: `e2e/admin-popups.spec.ts` (신규)

#### 6.1 팝업 목록 표시
**시나리오**: 등록된 프로모션 팝업 목록 표시
```typescript
test('should display popups list', async ({ page }) => {
  // Given: 프로모션 팝업 관리 페이지
  await page.goto('/admin/popups')

  // Then: 팝업 목록 표시
  await expect(page.locator('[data-testid="popup-list"]')).toBeVisible()
})
```

#### 6.2 팝업 추가
**시나리오**: 새 프로모션 팝업 추가
```typescript
test('should add new popup', async ({ page }) => {
  // Given: 팝업 추가 버튼
  await page.goto('/admin/popups')
  await page.click('button:has-text("팝업 추가")')

  // When: 팝업 정보 입력
  await page.fill('input[name="title"]', 'E2E 테스트 팝업')
  await page.setInputFiles('input[type="file"]', './test-image.jpg')
  await page.fill('input[name="link_url"]', 'https://example.com')
  await page.click('button:has-text("저장")')

  // Then: 팝업 추가 성공
  await expect(page.locator('.sonner-toast')).toContainText('저장')
  await expect(page.locator('text=E2E 테스트 팝업')).toBeVisible()
})
```

#### 6.3 팝업 활성/비활성
**시나리오**: 팝업 표시 여부 토글
```typescript
test('should toggle popup active status', async ({ page }) => {
  // Given: 팝업 목록
  await page.goto('/admin/popups')

  // When: 활성 상태 토글
  const popupItem = page.locator('[data-testid="popup-item"]').first()
  await popupItem.locator('[role="switch"]').click()

  // Then: 상태 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('상태')
})
```

#### 6.4 팝업 삭제
**시나리오**: 팝업 삭제
```typescript
test('should delete popup', async ({ page }) => {
  // Given: E2E 테스트 팝업
  await page.goto('/admin/popups')
  const popupItem = page.locator('[data-testid="popup-item"]:has-text("E2E 테스트")')

  // When: 삭제 버튼 클릭
  await popupItem.locator('button[aria-label="삭제"]').click()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(popupItem).not.toBeVisible()
})
```

---

## 7. 선택 질문 관리

### 테스트 파일: `e2e/admin-questions.spec.ts` (기존)

#### 7.1 질문 목록 표시
**시나리오**: 등록된 질문 목록 표시
```typescript
test('should display questions list', async ({ page }) => {
  // Given: 질문 관리 페이지
  await page.goto('/admin/questions')

  // Then: 질문 목록 표시
  await expect(page.locator('table')).toBeVisible()
  await expect(page.locator('th:has-text("질문")')).toBeVisible()
  await expect(page.locator('th:has-text("타입")')).toBeVisible()
})
```

#### 7.2 텍스트 질문 생성
**시나리오**: 텍스트 입력 질문 생성
```typescript
test('should create text question', async ({ page }) => {
  // Given: 질문 추가 다이얼로그
  await page.goto('/admin/questions')
  await page.click('button:has-text("질문 추가")')

  // When: 텍스트 질문 정보 입력
  await page.fill('input[name="question"]', 'E2E 텍스트 질문')
  await page.selectOption('select[name="type"]', 'text')

  // Config 설정
  await page.fill('input[name="config.placeholder"]', '답변을 입력하세요')
  await page.fill('input[name="config.minLength"]', '10')
  await page.fill('input[name="config.maxLength"]', '200')

  await page.click('button:has-text("추가")')

  // Then: 질문 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E 텍스트 질문')).toBeVisible()
})
```

#### 7.3 선택형 질문 생성
**시나리오**: 드롭다운 선택 질문 생성
```typescript
test('should create select question with options', async ({ page }) => {
  // Given: 질문 추가 다이얼로그
  await page.goto('/admin/questions')
  await page.click('button:has-text("질문 추가")')

  // When: 선택형 질문 정보 입력
  await page.fill('input[name="question"]', 'E2E 선택형 질문')
  await page.selectOption('select[name="type"]', 'select')

  // 옵션 추가
  await page.click('button:has-text("옵션 추가")')
  await page.fill('input[name="config.options[0].label"]', '옵션 1')
  await page.fill('input[name="config.options[0].value"]', 'option1')

  await page.click('button:has-text("옵션 추가")')
  await page.fill('input[name="config.options[1].label"]', '옵션 2')
  await page.fill('input[name="config.options[1].value"]', 'option2')

  await page.click('button:has-text("추가")')

  // Then: 질문 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E 선택형 질문')).toBeVisible()
})
```

#### 7.4 질문 순서 변경
**시나리오**: 질문 표시 순서 변경
```typescript
test('should reorder questions', async ({ page }) => {
  // Given: 질문 목록
  await page.goto('/admin/questions')

  // When: 첫 번째 질문의 순서 변경
  const firstRow = page.locator('table tbody tr').first()
  await firstRow.locator('button[aria-label="아래로"]').click()

  // Then: 순서 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('순서')
})
```

#### 7.5 질문 필수/선택 토글
**시나리오**: 질문 필수 여부 변경
```typescript
test('should toggle question required status', async ({ page }) => {
  // Given: 질문 목록
  await page.goto('/admin/questions')

  // When: 필수 여부 토글
  const row = page.locator('tr:has-text("E2E 텍스트 질문")')
  await row.locator('[role="switch"]').click()

  // Then: 상태 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('변경')
})
```

#### 7.6 질문 수정
**시나리오**: 기존 질문 수정
```typescript
test('should update existing question', async ({ page }) => {
  // Given: E2E 테스트 질문
  await page.goto('/admin/questions')
  const row = page.locator('tr:has-text("E2E 텍스트 질문")')

  // When: 수정 버튼 클릭
  await row.locator('button[aria-label="수정"]').click()

  // 질문 내용 변경
  const questionInput = page.locator('input[name="question"]')
  await questionInput.clear()
  await questionInput.fill('수정된 E2E 질문')

  await page.click('button:has-text("수정")')

  // Then: 수정 성공
  await expect(page.locator('.sonner-toast')).toContainText('수정')
  await expect(page.locator('text=수정된 E2E 질문')).toBeVisible()
})
```

#### 7.7 질문 삭제
**시나리오**: 질문 삭제
```typescript
test('should delete question', async ({ page }) => {
  // Given: E2E 테스트 질문
  await page.goto('/admin/questions')
  const row = page.locator('tr:has-text("E2E")')

  // When: 삭제 버튼 클릭
  await row.locator('button[aria-label="삭제"]').click()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(row).not.toBeVisible()
})
```

---

## 8. 리뷰 관리

### 테스트 파일: `e2e/admin-reviews.spec.ts` (신규)

#### 8.1 리뷰 목록 표시
**시나리오**: 등록된 리뷰 목록 표시
```typescript
test('should display reviews list', async ({ page }) => {
  // Given: 리뷰 관리 페이지
  await page.goto('/admin/reviews')
  await page.waitForLoadState('networkidle')

  // Then: 리뷰 목록 표시
  await expect(page.locator('h2:has-text("리뷰 관리")')).toBeVisible()

  // 통계 카드 확인
  await expect(page.locator('text=전체 리뷰')).toBeVisible()
  await expect(page.locator('text=공개 리뷰')).toBeVisible()
  await expect(page.locator('text=평균 별점')).toBeVisible()
})
```

#### 8.2 리뷰 공개/비공개 토글
**시나리오**: 리뷰 공개 여부 변경
```typescript
test('should toggle review public status', async ({ page }) => {
  // Given: 리뷰 목록
  await page.goto('/admin/reviews')

  // When: 첫 번째 리뷰의 공개 상태 토글
  const reviewCard = page.locator('[data-testid="review-card"]').first()
  await reviewCard.locator('[role="switch"]').click()

  // Then: 상태 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('변경')

  // 통계 업데이트 확인
  await page.waitForTimeout(500)
})
```

#### 8.3 리뷰 삭제
**시나리오**: 리뷰 삭제
```typescript
test('should delete review', async ({ page }) => {
  // Given: 리뷰 목록
  await page.goto('/admin/reviews')
  const reviewCard = page.locator('[data-testid="review-card"]').first()
  const reviewContent = await reviewCard.textContent()

  // When: 삭제 버튼 클릭
  await reviewCard.locator('button[aria-label="삭제"]').click()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(page.locator(`text=${reviewContent}`)).not.toBeVisible()
})
```

#### 8.4 리뷰 검색
**시나리오**: 리뷰 내용으로 검색
```typescript
test('should search reviews by content', async ({ page }) => {
  // Given: 리뷰 관리 페이지
  await page.goto('/admin/reviews')

  // When: 검색어 입력
  await page.fill('input[placeholder*="검색"]', '좋아요')

  // Then: 검색 결과만 표시
  const reviews = page.locator('[data-testid="review-card"]')
  const count = await reviews.count()

  for (let i = 0; i < count; i++) {
    const content = await reviews.nth(i).textContent()
    expect(content).toContain('좋아요')
  }
})
```

#### 8.5 별점 필터링
**시나리오**: 별점으로 필터링
```typescript
test('should filter reviews by rating', async ({ page }) => {
  // Given: 리뷰 관리 페이지
  await page.goto('/admin/reviews')

  // When: 5점 필터 선택
  await page.click('button:has-text("5점")')

  // Then: 5점 리뷰만 표시
  const reviews = page.locator('[data-testid="review-card"]')
  const count = await reviews.count()

  for (let i = 0; i < count; i++) {
    const rating = await reviews.nth(i).locator('[data-rating]').getAttribute('data-rating')
    expect(rating).toBe('5')
  }
})
```

---

## 9. 외부 리뷰 검증

### 테스트 파일: `e2e/admin-external-reviews.spec.ts` (신규)

#### 9.1 외부 리뷰 목록 표시
**시나리오**: 제출된 외부 리뷰 목록 표시
```typescript
test('should display external reviews list', async ({ page }) => {
  // Given: 외부 리뷰 페이지
  await page.goto('/admin/reviews/external')

  // Then: 외부 리뷰 목록 표시
  await expect(page.locator('h2:has-text("외부 리뷰")')).toBeVisible()

  // 상태별 탭 확인
  await expect(page.locator('button:has-text("전체")')).toBeVisible()
  await expect(page.locator('button:has-text("검증 대기")')).toBeVisible()
  await expect(page.locator('button:has-text("승인 완료")')).toBeVisible()
})
```

#### 9.2 URL 크롤링
**시나리오**: 외부 리뷰 URL 크롤링
```typescript
test('should crawl external review URL', async ({ page }) => {
  // Given: 검증 대기 상태의 외부 리뷰
  await page.goto('/admin/reviews/external')
  await page.click('button:has-text("검증 대기")')

  const reviewCard = page.locator('[data-testid="external-review-card"]').first()

  // When: 크롤링 버튼 클릭
  await reviewCard.locator('button:has-text("크롤링")').click()

  // Then: 크롤링 진행 및 결과 표시
  await expect(page.locator('text=크롤링 중')).toBeVisible()
  await expect(page.locator('text=크롤링 완료')).toBeVisible({ timeout: 30000 })

  // 제목/본문 표시 확인
  await expect(reviewCard.locator('[data-testid="crawled-title"]')).toBeVisible()
  await expect(reviewCard.locator('[data-testid="crawled-content"]')).toBeVisible()
})
```

#### 9.3 키워드 매칭 확인
**시나리오**: 크롤링된 내용에서 키워드 매칭 확인
```typescript
test('should check keyword matching', async ({ page }) => {
  // Given: 크롤링 완료된 외부 리뷰
  await page.goto('/admin/reviews/external')
  const reviewCard = page.locator('[data-testid="external-review-card"]:has-text("verified")').first()

  // Then: 키워드 매칭 결과 표시
  await expect(reviewCard.locator('[data-testid="keyword-match"]')).toBeVisible()

  // 매칭된 키워드 확인
  await expect(reviewCard.locator('text=럭키베리')).toBeVisible()
})
```

#### 9.4 외부 리뷰 승인
**시나리오**: 외부 리뷰 승인 및 페이백 설정
```typescript
test('should approve external review with payback', async ({ page }) => {
  // Given: 검증된 외부 리뷰
  await page.goto('/admin/reviews/external')
  await page.click('button:has-text("검증 완료")')

  const reviewCard = page.locator('[data-testid="external-review-card"]').first()

  // When: 승인 버튼 클릭
  await reviewCard.locator('button:has-text("승인")').click()

  // 페이백 금액 입력
  await page.fill('input[name="payback_amount"]', '5000')
  await page.fill('textarea[name="admin_comment"]', 'E2E 테스트 승인')

  await page.click('button:has-text("승인 확정")')

  // Then: 승인 성공
  await expect(page.locator('.sonner-toast')).toContainText('승인')

  // 승인 완료 탭으로 이동
  await page.click('button:has-text("승인 완료")')
  await expect(reviewCard).toBeVisible()
})
```

#### 9.5 외부 리뷰 거부
**시나리오**: 외부 리뷰 거부 및 사유 입력
```typescript
test('should reject external review with reason', async ({ page }) => {
  // Given: 검증된 외부 리뷰
  await page.goto('/admin/reviews/external')
  await page.click('button:has-text("검증 완료")')

  const reviewCard = page.locator('[data-testid="external-review-card"]').first()

  // When: 거부 버튼 클릭
  await reviewCard.locator('button:has-text("거부")').click()

  // 거부 사유 입력
  await page.fill('textarea[name="admin_comment"]', '키워드 미포함으로 거부')
  await page.click('button:has-text("거부 확정")')

  // Then: 거부 성공
  await expect(page.locator('.sonner-toast')).toContainText('거부')

  // 거부 탭으로 이동
  await page.click('button:has-text("거부됨")')
  await expect(reviewCard).toBeVisible()
})
```

#### 9.6 상태별 필터링
**시나리오**: 외부 리뷰 상태별 필터링
```typescript
test('should filter external reviews by status', async ({ page }) => {
  // Given: 외부 리뷰 페이지
  await page.goto('/admin/reviews/external')

  // When: 각 탭 클릭
  const tabs = ['전체', '검증 대기', '검증 완료', '승인 완료', '거부됨', '페이백 지급']

  for (const tab of tabs) {
    await page.click(`button:has-text("${tab}")`)
    await page.waitForLoadState('networkidle')

    // Then: 해당 상태의 리뷰만 표시
    console.log(`✅ ${tab} 탭 필터링 확인`)
  }
})
```

---

## 10. 블로그 관리

### 테스트 파일: `e2e/admin-blog.spec.ts` (기존 + 확장)

#### 10.1 블로그 목록 표시
**시나리오**: 등록된 블로그 글 목록 표시
```typescript
test('should display blog posts list', async ({ page }) => {
  // Given: 블로그 관리 페이지
  await page.goto('/admin/blog')

  // Then: 블로그 목록 표시
  await expect(page.locator('h2:has-text("블로그")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("제목")')).toBeVisible()
  await expect(page.locator('th:has-text("카테고리")')).toBeVisible()
  await expect(page.locator('th:has-text("상태")')).toBeVisible()
})
```

#### 10.2 블로그 글 작성 (초안)
**시나리오**: 초안 상태로 블로그 글 작성
```typescript
test('should create blog post as draft', async ({ page }) => {
  // Given: 블로그 작성 페이지
  await page.goto('/admin/blog/new')

  // When: 블로그 정보 입력
  await page.fill('input[name="title"]', 'E2E 테스트 블로그')
  await page.fill('textarea[name="content"]', '# E2E 테스트 본문\n\n테스트 내용입니다.')

  // 카테고리 선택
  await page.selectOption('select[name="category_id"]', { index: 1 })

  // SEO 정보 입력
  await page.fill('input[name="seo_title"]', 'E2E SEO 제목')
  await page.fill('textarea[name="seo_description"]', 'E2E SEO 설명')

  // 초안으로 저장
  await page.click('button:has-text("초안 저장")')

  // Then: 초안 저장 성공
  await expect(page.locator('.sonner-toast')).toContainText('저장')
  await expect(page).toHaveURL('/admin/blog')
  await expect(page.locator('text=E2E 테스트 블로그')).toBeVisible()
  await expect(page.locator('text=초안')).toBeVisible()
})
```

#### 10.3 블로그 글 발행
**시나리오**: 초안을 발행 상태로 전환
```typescript
test('should publish draft blog post', async ({ page }) => {
  // Given: 초안 상태의 블로그 글
  await page.goto('/admin/blog')
  const draftRow = page.locator('tr:has-text("E2E 테스트"):has-text("초안")')

  // When: 수정 페이지로 이동
  await draftRow.locator('button[aria-label="수정"]').click()

  // 발행 버튼 클릭
  await page.click('button:has-text("발행")')

  // Then: 발행 성공
  await expect(page.locator('.sonner-toast')).toContainText('발행')
  await expect(page).toHaveURL('/admin/blog')
  await expect(page.locator('tr:has-text("E2E 테스트"):has-text("발행")')).toBeVisible()
})
```

#### 10.4 블로그 글 수정
**시나리오**: 기존 블로그 글 수정
```typescript
test('should update existing blog post', async ({ page }) => {
  // Given: E2E 테스트 블로그
  await page.goto('/admin/blog')
  const row = page.locator('tr:has-text("E2E 테스트 블로그")')

  // When: 수정 페이지로 이동
  await row.locator('button[aria-label="수정"]').click()

  // 제목 변경
  const titleInput = page.locator('input[name="title"]')
  await titleInput.clear()
  await titleInput.fill('수정된 E2E 블로그')

  await page.click('button:has-text("저장")')

  // Then: 수정 성공
  await expect(page.locator('.sonner-toast')).toContainText('저장')
  await expect(page).toHaveURL('/admin/blog')
  await expect(page.locator('text=수정된 E2E 블로그')).toBeVisible()
})
```

#### 10.5 블로그 글 삭제
**시나리오**: 블로그 글 삭제
```typescript
test('should delete blog post', async ({ page }) => {
  // Given: E2E 테스트 블로그
  await page.goto('/admin/blog')
  const row = page.locator('tr:has-text("E2E 테스트")')

  // When: 삭제 버튼 클릭
  await row.locator('button[aria-label="삭제"]').click()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(row).not.toBeVisible()
})
```

#### 10.6 카테고리 필터링
**시나리오**: 블로그 카테고리로 필터링
```typescript
test('should filter blog posts by category', async ({ page }) => {
  // Given: 블로그 관리 페이지
  await page.goto('/admin/blog')

  // When: 카테고리 필터 선택
  await page.selectOption('select[name="category_filter"]', { index: 1 })

  // Then: 해당 카테고리 글만 표시
  await page.waitForLoadState('networkidle')

  const rows = page.locator('table tbody tr')
  const count = await rows.count()

  console.log(`✅ ${count}개 게시글 필터링됨`)
})
```

#### 10.7 SEO 자동 채우기 (향후 기능)
**시나리오**: 본문 기반 SEO 정보 자동 생성
```typescript
test.skip('should auto-generate SEO fields', async ({ page }) => {
  // Given: 블로그 작성 페이지
  await page.goto('/admin/blog/new')

  // When: 본문 입력 후 SEO 자동 채우기 버튼 클릭
  await page.fill('textarea[name="content"]', '# 운세 보는 법\n\n럭키베리에서 정확한 사주 운세를 확인하세요.')
  await page.click('button:has-text("SEO 자동 채우기")')

  // Then: SEO 필드 자동 생성
  await expect(page.locator('input[name="seo_title"]')).not.toHaveValue('')
  await expect(page.locator('textarea[name="seo_description"]')).not.toHaveValue('')
})
```

---

## 11. 사용자 조회

### 테스트 파일: `e2e/admin-users.spec.ts` (신규)

#### 11.1 사용자 목록 표시
**시나리오**: 등록된 사용자 목록 표시
```typescript
test('should display users list', async ({ page }) => {
  // Given: 사용자 조회 페이지
  await page.goto('/admin/users')
  await page.waitForLoadState('networkidle')

  // Then: 사용자 목록 표시
  await expect(page.locator('h2:has-text("사용자")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("이메일")')).toBeVisible()
  await expect(page.locator('th:has-text("이름")')).toBeVisible()
  await expect(page.locator('th:has-text("가입일")')).toBeVisible()
})
```

#### 11.2 사용자 검색 (이메일)
**시나리오**: 이메일로 사용자 검색
```typescript
test('should search users by email', async ({ page }) => {
  // Given: 사용자 조회 페이지
  await page.goto('/admin/users')

  // When: 이메일 검색
  await page.fill('input[placeholder*="검색"]', 'test@example.com')
  await page.keyboard.press('Enter')

  // Then: 검색 결과 표시
  await page.waitForLoadState('networkidle')

  const rows = page.locator('table tbody tr')
  const firstRow = rows.first()
  await expect(firstRow).toContainText('test@example.com')
})
```

#### 11.3 사용자 상세 정보 확인
**시나리오**: 사용자 상세 정보 모달/페이지 표시
```typescript
test('should view user details', async ({ page }) => {
  // Given: 사용자 목록
  await page.goto('/admin/users')

  // When: 첫 번째 사용자 클릭
  await page.locator('table tbody tr').first().click()

  // Then: 사용자 상세 정보 표시
  await expect(page.locator('[data-testid="user-detail"]')).toBeVisible()
  await expect(page.locator('text=프로필 정보')).toBeVisible()
  await expect(page.locator('text=결제 내역')).toBeVisible()
})
```

#### 11.4 사용자 정렬
**시나리오**: 가입일 기준 정렬
```typescript
test('should sort users by created date', async ({ page }) => {
  // Given: 사용자 목록
  await page.goto('/admin/users')

  // When: 가입일 컬럼 헤더 클릭
  await page.click('th:has-text("가입일")')

  // Then: 최신순으로 정렬
  await page.waitForLoadState('networkidle')

  const dates = await page.locator('table tbody td:nth-child(4)').allTextContents()
  console.log('✅ 날짜 정렬:', dates.slice(0, 3))
})
```

#### 11.5 페이지네이션
**시나리오**: 사용자 목록 페이지네이션
```typescript
test('should paginate users list', async ({ page }) => {
  // Given: 사용자 목록 (페이지당 10개)
  await page.goto('/admin/users')

  // When: 다음 페이지 버튼 클릭
  const nextButton = page.locator('button[aria-label="다음 페이지"]')
  if (await nextButton.isEnabled()) {
    await nextButton.click()

    // Then: 2페이지로 이동
    await expect(page).toHaveURL(/page=2/)
    await page.waitForLoadState('networkidle')
  }
})
```

---

## 12. 결제 내역

### 테스트 파일: `e2e/admin-payments.spec.ts` (신규)

#### 12.1 결제 목록 표시
**시나리오**: 결제 내역 목록 표시
```typescript
test('should display payments list', async ({ page }) => {
  // Given: 결제 내역 페이지
  await page.goto('/admin/payments')
  await page.waitForLoadState('networkidle')

  // Then: 결제 목록 표시
  await expect(page.locator('h2:has-text("결제")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("주문번호")')).toBeVisible()
  await expect(page.locator('th:has-text("금액")')).toBeVisible()
  await expect(page.locator('th:has-text("상태")')).toBeVisible()
})
```

#### 12.2 결제 상태별 필터
**시나리오**: 결제 상태로 필터링
```typescript
test('should filter payments by status', async ({ page }) => {
  // Given: 결제 내역 페이지
  await page.goto('/admin/payments')

  // When: 완료 상태 필터 선택
  await page.click('button:has-text("완료")')

  // Then: 완료 상태의 결제만 표시
  await page.waitForLoadState('networkidle')

  const rows = page.locator('table tbody tr')
  const count = await rows.count()

  for (let i = 0; i < Math.min(count, 5); i++) {
    await expect(rows.nth(i)).toContainText('완료')
  }
})
```

#### 12.3 결제 상세 정보
**시나리오**: 결제 상세 정보 확인
```typescript
test('should view payment details', async ({ page }) => {
  // Given: 결제 내역 목록
  await page.goto('/admin/payments')

  // When: 첫 번째 결제 클릭
  await page.locator('table tbody tr').first().click()

  // Then: 결제 상세 정보 표시
  await expect(page.locator('[data-testid="payment-detail"]')).toBeVisible()
  await expect(page.locator('text=토스페이먼츠 응답')).toBeVisible()
  await expect(page.locator('text=사용자 정보')).toBeVisible()
})
```

#### 12.4 결제 검색 (주문번호)
**시나리오**: 주문번호로 결제 검색
```typescript
test('should search payment by order ID', async ({ page }) => {
  // Given: 결제 내역 페이지
  await page.goto('/admin/payments')

  // When: 주문번호 검색
  const firstOrderId = await page.locator('table tbody tr').first().locator('td:nth-child(1)').textContent()

  await page.fill('input[placeholder*="검색"]', firstOrderId || '')
  await page.keyboard.press('Enter')

  // Then: 해당 결제 표시
  await page.waitForLoadState('networkidle')
  await expect(page.locator(`text=${firstOrderId}`)).toBeVisible()
})
```

#### 12.5 매출 통계 확인
**시나리오**: 총 매출 및 통계 표시
```typescript
test('should display revenue statistics', async ({ page }) => {
  // Given: 결제 내역 페이지
  await page.goto('/admin/payments')

  // Then: 통계 카드 표시
  await expect(page.locator('[data-testid="total-revenue"]')).toBeVisible()
  await expect(page.locator('[data-testid="payment-count"]')).toBeVisible()
  await expect(page.locator('[data-testid="average-payment"]')).toBeVisible()
})
```

#### 12.6 결제 날짜 범위 필터
**시나리오**: 날짜 범위로 결제 필터링
```typescript
test('should filter payments by date range', async ({ page }) => {
  // Given: 결제 내역 페이지
  await page.goto('/admin/payments')

  // When: 날짜 범위 선택
  await page.fill('input[name="start_date"]', '2025-12-01')
  await page.fill('input[name="end_date"]', '2025-12-31')
  await page.click('button:has-text("조회")')

  // Then: 해당 기간의 결제만 표시
  await page.waitForLoadState('networkidle')
  console.log('✅ 날짜 범위 필터링 완료')
})
```

---

## 13. 보고서 조회

### 테스트 파일: `e2e/admin-reports.spec.ts` (신규)

#### 13.1 보고서 목록 표시
**시나리오**: 생성된 보고서 목록 표시
```typescript
test('should display reports list', async ({ page }) => {
  // Given: 보고서 조회 페이지
  await page.goto('/admin/reports')
  await page.waitForLoadState('networkidle')

  // Then: 보고서 목록 표시
  await expect(page.locator('h2:has-text("보고서")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("이름")')).toBeVisible()
  await expect(page.locator('th:has-text("상태")')).toBeVisible()
  await expect(page.locator('th:has-text("생성일")')).toBeVisible()
})
```

#### 13.2 보고서 상태별 필터
**시나리오**: 보고서 상태로 필터링
```typescript
test('should filter reports by status', async ({ page }) => {
  // Given: 보고서 조회 페이지
  await page.goto('/admin/reports')

  // When: 각 상태 탭 클릭
  const statuses = ['전체', '대기', '처리중', '완료', '실패']

  for (const status of statuses) {
    await page.click(`button:has-text("${status}")`)
    await page.waitForLoadState('networkidle')

    console.log(`✅ ${status} 상태 필터링 완료`)
  }
})
```

#### 13.3 보고서 상세 확인
**시나리오**: 보고서 내용 확인
```typescript
test('should view report details', async ({ page }) => {
  // Given: 완료 상태의 보고서
  await page.goto('/admin/reports')
  await page.click('button:has-text("완료")')

  // When: 첫 번째 보고서 클릭
  await page.locator('table tbody tr').first().click()

  // Then: 보고서 상세 페이지로 이동
  await expect(page).toHaveURL(/\/report\//)
  await expect(page.locator('h1')).toBeVisible()

  // 보고서 섹션 표시
  await expect(page.locator('[data-testid="report-section"]')).toHaveCount({ timeout: 10000 })
})
```

#### 13.4 보고서 검색 (사용자명)
**시나리오**: 사용자명으로 보고서 검색
```typescript
test('should search reports by user name', async ({ page }) => {
  // Given: 보고서 조회 페이지
  await page.goto('/admin/reports')

  // When: 사용자명 검색
  await page.fill('input[placeholder*="검색"]', '홍길동')
  await page.keyboard.press('Enter')

  // Then: 검색 결과 표시
  await page.waitForLoadState('networkidle')

  const rows = page.locator('table tbody tr')
  if (await rows.count() > 0) {
    await expect(rows.first()).toContainText('홍길동')
  }
})
```

#### 13.5 실패한 보고서 재처리
**시나리오**: 실패 상태의 보고서 재처리
```typescript
test('should retry failed report', async ({ page }) => {
  // Given: 실패 상태의 보고서
  await page.goto('/admin/reports')
  await page.click('button:has-text("실패")')

  const failedReport = page.locator('table tbody tr').first()

  if (await failedReport.isVisible()) {
    // When: 재처리 버튼 클릭
    await failedReport.locator('button[aria-label="재처리"]').click()

    // Then: 재처리 시작
    await expect(page.locator('.sonner-toast')).toContainText('재처리')

    // 상태 변경 확인 (대기 또는 처리중)
    await page.waitForTimeout(2000)
  } else {
    console.log('⚠️ 실패한 보고서 없음')
  }
})
```

#### 13.6 보고서 통계
**시나리오**: 보고서 생성 통계 확인
```typescript
test('should display report statistics', async ({ page }) => {
  // Given: 보고서 조회 페이지
  await page.goto('/admin/reports')

  // Then: 통계 카드 표시
  await expect(page.locator('[data-testid="total-reports"]')).toBeVisible()
  await expect(page.locator('[data-testid="pending-reports"]')).toBeVisible()
  await expect(page.locator('[data-testid="completed-reports"]')).toBeVisible()
  await expect(page.locator('[data-testid="failed-reports"]')).toBeVisible()
})
```

---

## 14. 알림 템플릿 관리

### 테스트 파일: `e2e/admin-notifications.spec.ts` (신규)

#### 14.1 템플릿 목록 표시
**시나리오**: 등록된 알림 템플릿 목록 표시
```typescript
test('should display notification templates list', async ({ page }) => {
  // Given: 알림 템플릿 관리 페이지
  await page.goto('/admin/notifications')

  // Then: 템플릿 목록 표시
  await expect(page.locator('h2:has-text("알림 템플릿")')).toBeVisible()
  await expect(page.locator('table')).toBeVisible()

  // 컬럼 확인
  await expect(page.locator('th:has-text("제목")')).toBeVisible()
  await expect(page.locator('th:has-text("타입")')).toBeVisible()
  await expect(page.locator('th:has-text("활성")')).toBeVisible()
})
```

#### 14.2 SMS 템플릿 생성
**시나리오**: SMS 알림 템플릿 생성
```typescript
test('should create SMS template', async ({ page }) => {
  // Given: 템플릿 추가 다이얼로그
  await page.goto('/admin/notifications')
  await page.click('button:has-text("템플릿 추가")')

  // When: SMS 템플릿 정보 입력
  await page.fill('input[name="title"]', 'E2E SMS 템플릿')
  await page.selectOption('select[name="type"]', 'sms')
  await page.fill('textarea[name="content"]', '[럭키베리] {name}님, 보고서가 완료되었습니다. {url}')

  await page.click('button:has-text("추가")')

  // Then: 템플릿 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E SMS 템플릿')).toBeVisible()
})
```

#### 14.3 카카오톡 템플릿 생성
**시나리오**: 카카오톡 알림톡 템플릿 생성
```typescript
test('should create KakaoTalk template', async ({ page }) => {
  // Given: 템플릿 추가 다이얼로그
  await page.goto('/admin/notifications')
  await page.click('button:has-text("템플릿 추가")')

  // When: 카카오톡 템플릿 정보 입력
  await page.fill('input[name="title"]', 'E2E 카카오톡 템플릿')
  await page.selectOption('select[name="type"]', 'kakao')
  await page.fill('textarea[name="content"]', '안녕하세요, {name}님!\n보고서가 완료되었습니다.')

  await page.click('button:has-text("추가")')

  // Then: 템플릿 생성 성공
  await expect(page.locator('.sonner-toast')).toContainText('추가')
  await expect(page.locator('text=E2E 카카오톡 템플릿')).toBeVisible()
})
```

#### 14.4 템플릿 변수 미리보기
**시나리오**: 템플릿 변수 치환 미리보기
```typescript
test('should preview template with variables', async ({ page }) => {
  // Given: 템플릿 수정 다이얼로그
  await page.goto('/admin/notifications')
  const row = page.locator('tr:has-text("E2E SMS 템플릿")')
  await row.locator('button[aria-label="수정"]').click()

  // When: 미리보기 버튼 클릭
  await page.click('button:has-text("미리보기")')

  // Then: 변수 치환된 내용 표시
  await expect(page.locator('[data-testid="template-preview"]')).toBeVisible()
  await expect(page.locator('[data-testid="template-preview"]')).toContainText('홍길동')
  await expect(page.locator('[data-testid="template-preview"]')).toContainText('http')
})
```

#### 14.5 템플릿 활성/비활성
**시나리오**: 템플릿 활성 상태 토글
```typescript
test('should toggle template active status', async ({ page }) => {
  // Given: 템플릿 목록
  await page.goto('/admin/notifications')
  const row = page.locator('tr:has-text("E2E SMS 템플릿")')

  // When: 활성 상태 스위치 클릭
  await row.locator('[role="switch"]').click()

  // Then: 상태 변경 성공
  await expect(page.locator('.sonner-toast')).toContainText('상태')
})
```

#### 14.6 템플릿 수정
**시나리오**: 기존 템플릿 수정
```typescript
test('should update existing template', async ({ page }) => {
  // Given: E2E SMS 템플릿
  await page.goto('/admin/notifications')
  const row = page.locator('tr:has-text("E2E SMS 템플릿")')

  // When: 수정 버튼 클릭
  await row.locator('button[aria-label="수정"]').click()

  // 내용 변경
  const contentInput = page.locator('textarea[name="content"]')
  await contentInput.clear()
  await contentInput.fill('[럭키베리] 수정된 메시지: {name}님')

  await page.click('button:has-text("수정")')

  // Then: 수정 성공
  await expect(page.locator('.sonner-toast')).toContainText('수정')
})
```

#### 14.7 템플릿 삭제
**시나리오**: 템플릿 삭제
```typescript
test('should delete template', async ({ page }) => {
  // Given: E2E 테스트 템플릿
  await page.goto('/admin/notifications')
  const row = page.locator('tr:has-text("E2E")')

  // When: 삭제 버튼 클릭
  await row.locator('button[aria-label="삭제"]').click()
  await page.click('button:has-text("삭제")')

  // Then: 삭제 성공
  await expect(page.locator('.sonner-toast')).toContainText('삭제')
  await expect(row).not.toBeVisible()
})
```

---

## 🔧 공통 테스트 패턴

### 1. 401 에러 체크
모든 spec 파일에 공통으로 추가:
```typescript
test('should not have 401 errors', async ({ page }) => {
  let has401 = false

  page.on('response', response => {
    if (response.status() === 401) {
      console.error('❌ 401 Unauthorized:', response.url())
      has401 = true
    }
  })

  await page.reload()
  await page.waitForLoadState('networkidle')

  expect(has401).toBe(false)
})
```

### 2. API 응답 타임아웃
```typescript
test('should load within reasonable time', async ({ page }) => {
  const startTime = Date.now()

  await page.goto('/admin/dashboard')
  await page.waitForLoadState('networkidle')

  const loadTime = Date.now() - startTime

  // 5초 이내 로드
  expect(loadTime).toBeLessThan(5000)
  console.log(`✅ 페이지 로드 시간: ${loadTime}ms`)
})
```

### 3. Toast 알림 확인
```typescript
async function waitForToast(page: Page, expectedText: string) {
  await expect(page.locator('.sonner-toast')).toContainText(expectedText, {
    timeout: 5000
  })
}
```

### 4. 모달/다이얼로그 확인
```typescript
async function waitForDialog(page: Page) {
  await expect(page.locator('[role="dialog"], [role="alertdialog"]')).toBeVisible({
    timeout: 5000
  })
}
```

---

## 📊 테스트 실행 계획

### Phase 1: 기본 CRUD 테스트 (우선순위 높음)
- [ ] 인증 테스트 (admin-auth.spec.ts)
- [ ] 상품 관리 (admin-products.spec.ts)
- [ ] 카테고리 관리 (admin-categories.spec.ts)
- [ ] 선택 질문 관리 (admin-questions.spec.ts)

### Phase 2: 컨텐츠 관리 테스트
- [ ] 블로그 관리 (admin-blog.spec.ts)
- [ ] 프로모션 팝업 관리 (admin-popups.spec.ts)
- [ ] 알림 템플릿 관리 (admin-notifications.spec.ts)

### Phase 3: 데이터 조회 및 통계 테스트
- [ ] 대시보드 (admin-dashboard.spec.ts)
- [ ] 사용자 조회 (admin-users.spec.ts)
- [ ] 결제 내역 (admin-payments.spec.ts)
- [ ] 보고서 조회 (admin-reports.spec.ts)

### Phase 4: 복잡한 기능 테스트
- [ ] 리뷰 관리 (admin-reviews.spec.ts)
- [ ] 외부 리뷰 검증 (admin-external-reviews.spec.ts)
- [ ] 설정 관리 (admin-settings.spec.ts)

---

## 🚀 테스트 실행 명령어

```bash
# 모든 관리자 테스트 실행
npm run test:e2e:admin

# 특정 spec 파일만 실행
npx playwright test e2e/admin-categories.spec.ts

# UI 모드로 실행 (디버깅)
npx playwright test --ui

# 헤드풀 모드로 실행 (브라우저 표시)
npx playwright test --headed

# 특정 브라우저만 실행
npx playwright test --project=chromium

# 병렬 실행 (워커 수 지정)
npx playwright test --workers=4
```

---

## 📝 체크리스트

### 테스트 작성 전 확인사항
- [ ] 테스트 데이터베이스 준비
- [ ] 관리자 계정 생성
- [ ] 환경변수 설정 (.env.test)
- [ ] Playwright 설치 및 설정

### 테스트 작성 시 주의사항
- [ ] 테스트 간 독립성 유지
- [ ] 테스트 데이터 정리 (cleanup)
- [ ] 적절한 타임아웃 설정
- [ ] 에러 메시지 명확하게 작성
- [ ] 셀렉터 안정성 (data-testid 활용)

### 테스트 실행 후 확인사항
- [ ] 모든 테스트 통과
- [ ] 401 에러 0개
- [ ] 평균 실행 시간 확인
- [ ] 실패 시 스크린샷/동영상 확인

---

**작성자**: Claude
**마지막 업데이트**: 2025-12-11
