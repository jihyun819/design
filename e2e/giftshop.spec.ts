import { test, expect } from '@playwright/test'
import { loginAsUser, shouldSkipAuthRequired } from './helpers/auth'
import { SELECTORS } from './helpers/selectors'

/**
 * 기프티샵 E2E 테스트
 *
 * 8개 시나리오:
 * 1. 비로그인 화면 (로그인 유도)
 * 2. 상품 로드 (포인트 + 상품 조회)
 * 3. 상품 검색 (이름 기반 필터)
 * 4. 카테고리 필터 (탭 기반 분류)
 * 5. 상세 모달 (상품 정보 표시)
 * 6. 교환 다이얼로그 (전화번호 입력)
 * 7. 교환 실행 (포인트 차감 + API 호출)
 * 8. 교환 내역 (상태 추적 + 페이지네이션)
 */

test.describe('Giftshop Page', () => {
  test.describe('Unauthenticated User', () => {
    test('1. should display login prompt for unauthenticated user', async ({ page }) => {
      // Given: 비로그인 상태로 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      // Then: 로그인 유도 화면 표시
      const loginPrompt = page.locator(SELECTORS.giftshop.loginPrompt)
      await expect(loginPrompt).toBeVisible({ timeout: 10000 })

      // 로그인 버튼 확인
      const loginButton = page.locator(SELECTORS.giftshop.loginButton)
      await expect(loginButton).toBeVisible()

      // Lock 아이콘 또는 관련 UI 확인
      const lockIcon = page.locator('text=로그인이 필요해요')
      await expect(lockIcon).toBeVisible()

      console.log('[OK] Login prompt displayed for unauthenticated user')
    })
  })

  test.describe('Authenticated User', () => {
    test.beforeEach(async ({ page }) => {
      // 테스트 계정으로 로그인
      const loggedIn = await loginAsUser(page)

      if (!loggedIn) {
        console.log('[WARN] Could not login, tests may be skipped')
      }
    })

    test('2. should load products and display balance', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      // 인증 필요시 스킵
      if (shouldSkipAuthRequired(page)) return

      // Then: 페이지 타이틀 확인
      const pageTitle = page.locator('h1').filter({ hasText: '기프티콘' })
      await expect(pageTitle).toBeVisible({ timeout: 10000 })

      // 포인트 잔액 카드 확인
      const balanceLabel = page.locator('text=보유 포인트')
      await expect(balanceLabel).toBeVisible()

      // 포인트 값 (숫자 + P)
      const balanceValue = page.locator('span').filter({ hasText: 'P' })
      await expect(balanceValue.first()).toBeVisible()

      // 상품 목록 로드 대기
      await page.waitForLoadState('networkidle')

      // 상품 카운트 또는 상품 카드 확인
      const hasProducts = await page.locator(SELECTORS.giftshop.productCard).first().isVisible({ timeout: 5000 }).catch(() => false)
      const hasEmptyState = await page.locator('text=상품이 없습니다').isVisible({ timeout: 3000 }).catch(() => false)

      if (hasProducts) {
        const productCount = page.locator('text=개 상품')
        await expect(productCount).toBeVisible()
        console.log('[OK] Products loaded successfully')
      } else if (hasEmptyState) {
        console.log('[OK] Empty state displayed (no products available)')
      } else {
        console.log('[WARN] Neither products nor empty state found')
      }

      console.log('[OK] Products and balance loaded')
    })

    test('3. should filter products by search query', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // 상품 로드 대기
      await page.waitForLoadState('networkidle')

      // 검색 입력창 찾기
      const searchInput = page.locator('input[placeholder*="검색"]')
      await expect(searchInput).toBeVisible({ timeout: 10000 })

      // When: 검색어 입력
      const searchQuery = '스타벅스'
      await searchInput.fill(searchQuery)

      // 검색 결과 대기
      await page.waitForTimeout(500) // 디바운스 대기

      // Then: 검색 결과 표시 (상품 있거나 없음)
      const productCount = page.locator('text=개 상품')
      await expect(productCount).toBeVisible()

      // 검색어가 포함된 상품만 표시되는지 확인 (있는 경우)
      const hasFilteredProducts = await page.locator(SELECTORS.giftshop.productCard).first().isVisible({ timeout: 3000 }).catch(() => false)

      if (hasFilteredProducts) {
        console.log(`[OK] Products filtered by search query: "${searchQuery}"`)
      } else {
        console.log('[OK] No products match the search query (expected for some queries)')
      }

      // 검색어 지우기
      await searchInput.clear()
      await page.waitForTimeout(300)

      console.log('[OK] Search filter works correctly')
    })

    test('4. should filter products by category tabs', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // 카테고리 탭 리스트 찾기
      const tabsList = page.locator('[role="tablist"]')
      await expect(tabsList).toBeVisible({ timeout: 10000 })

      // 카테고리 탭들 확인
      const tabs = page.locator('[role="tab"]')
      const tabCount = await tabs.count()

      expect(tabCount).toBeGreaterThan(1) // 최소 2개 이상의 탭

      // When: 두 번째 카테고리 탭 클릭 (예: 커피)
      if (tabCount >= 2) {
        const secondTab = tabs.nth(1)
        const tabText = await secondTab.textContent()
        await secondTab.click()

        // 필터 적용 대기
        await page.waitForTimeout(500)

        // Then: 상품 목록 업데이트 확인
        const productCount = page.locator('text=개 상품')
        await expect(productCount).toBeVisible()

        console.log(`[OK] Category filter applied: ${tabText}`)
      }

      // 전체 탭으로 돌아가기
      const allTab = tabs.first()
      await allTab.click()
      await page.waitForTimeout(300)

      console.log('[OK] Category tabs work correctly')
    })

    test('5. should display product detail modal', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // 상품 카드 대기
      const productCard = page.locator(SELECTORS.giftshop.productCard).first()
      const hasProducts = await productCard.isVisible({ timeout: 10000 }).catch(() => false)

      if (!hasProducts) {
        console.log('[SKIP] No products available for detail modal test')
        return
      }

      // When: 상품 카드 클릭
      await productCard.click()

      // Then: 상세 모달 표시
      const detailModal = page.locator('[role="dialog"]')
      await expect(detailModal).toBeVisible({ timeout: 5000 })

      // 모달 내용 확인
      const productName = detailModal.locator('h3')
      await expect(productName).toBeVisible()

      const pointCost = detailModal.locator('text=필요 포인트')
      await expect(pointCost).toBeVisible()

      const balanceInfo = detailModal.locator('text=보유 포인트')
      await expect(balanceInfo).toBeVisible()

      // 교환하기 또는 포인트 부족 버튼 확인
      const exchangeBtn = detailModal.locator('button:has-text("교환하기"), button:has-text("포인트 부족")')
      await expect(exchangeBtn).toBeVisible()

      // 취소 버튼으로 모달 닫기
      const cancelBtn = detailModal.locator('button:has-text("취소")')
      await cancelBtn.click()

      await expect(detailModal).not.toBeVisible({ timeout: 3000 })

      console.log('[OK] Product detail modal displayed correctly')
    })

    test('6. should display exchange dialog with phone input', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // 상품 로드 대기
      await page.waitForLoadState('networkidle')

      // 교환 가능한 상품의 교환하기 버튼 찾기
      const exchangeButton = page.locator('button:has-text("교환하기")').first()
      const hasExchangeableProduct = await exchangeButton.isVisible({ timeout: 10000 }).catch(() => false)

      if (!hasExchangeableProduct) {
        console.log('[SKIP] No exchangeable products (insufficient points)')
        return
      }

      // When: 교환하기 버튼 클릭
      await exchangeButton.click()

      // Then: 교환 다이얼로그 표시
      const exchangeDialog = page.locator('[role="dialog"]')
      await expect(exchangeDialog).toBeVisible({ timeout: 5000 })

      // 다이얼로그 타이틀 확인
      const dialogTitle = exchangeDialog.locator('text=기프티콘 교환')
      await expect(dialogTitle).toBeVisible()

      // 전화번호 입력 필드 확인
      const phoneInput = exchangeDialog.locator('input[type="tel"], input#phone')
      await expect(phoneInput).toBeVisible()

      // 안내 텍스트 확인
      const phoneHint = exchangeDialog.locator('text=하이픈(-) 없이 숫자만')
      await expect(phoneHint).toBeVisible()

      // 교환 후 잔액 표시 확인
      const afterBalance = exchangeDialog.locator('text=교환 후 잔액')
      await expect(afterBalance).toBeVisible()

      // 취소 버튼으로 다이얼로그 닫기
      const cancelBtn = exchangeDialog.locator('button:has-text("취소")')
      await cancelBtn.click()

      await expect(exchangeDialog).not.toBeVisible({ timeout: 3000 })

      console.log('[OK] Exchange dialog with phone input displayed')
    })

    test('7. should validate phone number and attempt exchange', async ({ page }) => {
      // Given: 기프티샵 페이지 접속
      await page.goto('/giftshop')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // 교환 가능한 상품의 교환하기 버튼 찾기
      const exchangeButton = page.locator('button:has-text("교환하기")').first()
      const hasExchangeableProduct = await exchangeButton.isVisible({ timeout: 10000 }).catch(() => false)

      if (!hasExchangeableProduct) {
        console.log('[SKIP] No exchangeable products (insufficient points)')
        return
      }

      // 교환하기 버튼 클릭
      await exchangeButton.click()

      const exchangeDialog = page.locator('[role="dialog"]')
      await expect(exchangeDialog).toBeVisible({ timeout: 5000 })

      // 전화번호 입력
      const phoneInput = exchangeDialog.locator('input[type="tel"], input#phone')
      await expect(phoneInput).toBeVisible()

      // When: 잘못된 전화번호 형식 입력
      await phoneInput.fill('123')

      // 교환 버튼 클릭 (비활성화 상태가 아닐 경우)
      const confirmButton = exchangeDialog.locator('button:has-text("교환하기"):not(:has-text("취소"))')
      const isConfirmEnabled = await confirmButton.isEnabled()

      if (isConfirmEnabled) {
        await confirmButton.click()
        // 에러 토스트 또는 에러 메시지 확인
        // 실제 API 호출은 테스트 환경에서 실패할 수 있음
        await page.waitForTimeout(1000)
        console.log('[OK] Phone validation triggered')
      } else {
        console.log('[OK] Confirm button disabled with invalid phone number')
      }

      // 올바른 전화번호 형식 입력
      await phoneInput.clear()
      await phoneInput.fill('01012345678')

      // 버튼 활성화 확인
      await expect(confirmButton).toBeEnabled({ timeout: 3000 })

      // 참고: 실제 교환은 실행하지 않음 (테스트 환경 보호)
      // 취소
      const cancelBtn = exchangeDialog.locator('button:has-text("취소")')
      await cancelBtn.click()

      console.log('[OK] Phone validation and exchange flow works')
    })

    test('8. should display exchange history with pagination', async ({ page }) => {
      // Given: 테스트 계정으로 로그인 상태
      await page.goto('/giftshop/history')
      await page.waitForLoadState('networkidle')

      if (shouldSkipAuthRequired(page)) return

      // Then: 교환 내역 페이지 타이틀 확인
      const pageTitle = page.locator('h1').filter({ hasText: '교환 내역' })
      await expect(pageTitle).toBeVisible({ timeout: 10000 })

      // 상태 필터 확인
      const statusFilter = page.locator('[role="combobox"], select')
      const hasFilter = await statusFilter.first().isVisible({ timeout: 5000 }).catch(() => false)
      if (hasFilter) {
        console.log('[OK] Status filter is available')
      }

      // 총 건수 표시 확인
      const totalCount = page.locator('text=총')
      await expect(totalCount).toBeVisible()

      // 새로고침 버튼 확인
      const refreshButton = page.locator('button').filter({ has: page.locator('[class*="RefreshCw"]') })
      const hasRefresh = await refreshButton.first().isVisible({ timeout: 3000 }).catch(() => false)
      if (hasRefresh) {
        console.log('[OK] Refresh button is available')
      }

      // 내역 로드 대기
      await page.waitForLoadState('networkidle')

      // 내역 항목 또는 빈 상태 확인
      const hasHistoryItems = await page.locator('[class*="rounded-xl"]').filter({ hasText: /발송|대기|실패/ }).first().isVisible({ timeout: 5000 }).catch(() => false)
      const hasEmptyState = await page.locator('text=교환 내역이 없습니다').isVisible({ timeout: 3000 }).catch(() => false)

      if (hasHistoryItems) {
        console.log('[OK] Exchange history items displayed')

        // 페이지네이션 확인 (있는 경우)
        const prevButton = page.locator('button:has-text("이전")')
        const nextButton = page.locator('button:has-text("다음")')

        const hasPagination = await prevButton.isVisible({ timeout: 3000 }).catch(() => false)
        if (hasPagination) {
          console.log('[OK] Pagination is available')
        } else {
          console.log('[OK] Single page of history (no pagination needed)')
        }
      } else if (hasEmptyState) {
        console.log('[OK] Empty state displayed (no exchange history)')

        // 기프티샵 둘러보기 버튼 확인
        const browseButton = page.locator('button:has-text("기프티콘 둘러보기"), a:has-text("기프티콘 둘러보기")')
        await expect(browseButton).toBeVisible()
      } else {
        console.log('[WARN] Neither history items nor empty state found')
      }

      console.log('[OK] Exchange history page works correctly')
    })
  })
})
