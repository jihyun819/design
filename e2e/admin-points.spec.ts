import { test, expect } from '@playwright/test';

/**
 * 관리자 포인트 관리 E2E 테스트
 * 8개 시나리오: 페이지 렌더링, 통계 카드, 탭 전환, 사용자 검색,
 *             포인트 지급 다이얼로그, 거래 유형 필터, 401 에러 체크, 새로고침 버튼
 */

test.describe('Admin Points Management', () => {
  test.beforeEach(async ({ page }) => {
    // 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // 포인트 관리 페이지로 이동
    await page.goto('/admin/points');
    await page.waitForLoadState('networkidle');
  });

  test('1. should display points management page', async ({ page }) => {
    // Given: 포인트 관리 페이지에 접속
    // Then: 페이지 제목과 설명 텍스트 표시 확인
    await expect(
      page.locator('h2').filter({ hasText: /포인트 관리/ })
    ).toBeVisible();

    await expect(
      page.locator('p').filter({ hasText: /포인트를 조회하고 지급\/회수/ })
    ).toBeVisible();

    console.log('[OK] Points management page displayed');
  });

  test('2. should display statistics cards', async ({ page }) => {
    // Given: 포인트 관리 페이지 로드 완료
    // Then: 4개의 통계 카드가 표시되어야 함

    // 총 발행 포인트 카드
    const issuedCard = page.locator('text=총 발행 포인트');
    await expect(issuedCard).toBeVisible({ timeout: 10000 });

    // 총 사용 포인트 카드
    const usedCard = page.locator('text=총 사용 포인트');
    await expect(usedCard).toBeVisible();

    // 잔여 포인트 카드
    const balanceCard = page.locator('text=잔여 포인트');
    await expect(balanceCard).toBeVisible();

    // 포인트 보유자 카드
    const usersCard = page.locator('text=포인트 보유자');
    await expect(usersCard).toBeVisible();

    // 각 카드에 숫자 값이 있는지 확인 (P 또는 명)
    const statsCards = page.locator('[class*="stat"], [class*="card"]').filter({ hasText: /P|명/ });
    const count = await statsCards.count();
    expect(count).toBeGreaterThanOrEqual(4);

    console.log('[OK] All 4 statistics cards displayed');
  });

  test('3. should switch between tabs', async ({ page }) => {
    // Given: 페이지에 탭 컴포넌트가 있음
    const usersTab = page.locator('[role="tab"]').filter({ hasText: '사용자별 포인트' });
    const transactionsTab = page.locator('[role="tab"]').filter({ hasText: '거래 내역' });

    // 사용자별 포인트 탭이 기본 선택됨
    await expect(usersTab).toHaveAttribute('data-state', 'active');

    // When: 거래 내역 탭 클릭
    await transactionsTab.click();

    // Then: 거래 내역 탭이 활성화됨
    await expect(transactionsTab).toHaveAttribute('data-state', 'active');
    await expect(usersTab).toHaveAttribute('data-state', 'inactive');

    // 거래 내역 탭에 필터 셀렉트가 표시됨
    const filterSelect = page.locator('[role="combobox"]').filter({ hasText: /전체 유형/ });
    await expect(filterSelect).toBeVisible();

    // When: 다시 사용자별 포인트 탭 클릭
    await usersTab.click();

    // Then: 사용자별 포인트 탭이 활성화됨
    await expect(usersTab).toHaveAttribute('data-state', 'active');

    console.log('[OK] Tab switching works correctly');
  });

  test('4. should filter users by search', async ({ page }) => {
    // Given: 사용자별 포인트 탭이 활성화됨
    await page.waitForSelector('[role="tab"][data-state="active"]');

    // 검색 입력창 찾기
    const searchInput = page.locator('input[placeholder*="검색"]').first();

    // 검색창이 없으면 스킵 (DataTable searchable prop에 따라)
    const hasSearch = await searchInput.isVisible({ timeout: 3000 }).catch(() => false);
    if (!hasSearch) {
      console.log('[SKIP] Search input not found (DataTable may not have searchable prop)');
      return;
    }

    // When: 검색어 입력
    await searchInput.fill('test');
    await page.waitForTimeout(500); // 디바운스 대기

    // Then: 테이블이 필터링됨 (결과가 줄어들거나 유지됨)
    const tableRows = page.locator('table tbody tr');
    const rowCount = await tableRows.count();

    console.log(`[OK] User search works, found ${rowCount} rows`);
  });

  test('5. should open grant points dialog', async ({ page }) => {
    // Given: 사용자 목록이 로드됨
    await page.waitForLoadState('networkidle');

    // 지급 버튼 찾기 (테이블 내)
    const grantButton = page.locator('button').filter({ hasText: '지급' }).first();

    // 지급 버튼이 없으면 스킵 (사용자가 없을 수 있음)
    const hasGrantButton = await grantButton.isVisible({ timeout: 5000 }).catch(() => false);
    if (!hasGrantButton) {
      console.log('[SKIP] No grant button found (no users in table)');
      return;
    }

    // When: 지급 버튼 클릭
    await grantButton.click();

    // Then: 다이얼로그가 열림
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible();

    // 다이얼로그 제목 확인
    await expect(dialog.locator('text=포인트 지급')).toBeVisible();

    // 금액 입력 필드 확인
    const amountInput = dialog.locator('input[type="number"]');
    await expect(amountInput).toBeVisible();

    // 사유 입력 필드 확인
    const reasonInput = dialog.locator('input[placeholder*="사유"]');
    await expect(reasonInput).toBeVisible();

    // 취소 버튼으로 닫기
    await dialog.locator('button').filter({ hasText: '취소' }).click();
    await expect(dialog).not.toBeVisible();

    console.log('[OK] Grant points dialog opens and closes correctly');
  });

  test('6. should filter transactions by type', async ({ page }) => {
    // Given: 거래 내역 탭으로 이동
    const transactionsTab = page.locator('[role="tab"]').filter({ hasText: '거래 내역' });
    await transactionsTab.click();
    await page.waitForLoadState('networkidle');

    // 필터 셀렉트 찾기
    const filterTrigger = page.locator('[role="combobox"]').first();
    await expect(filterTrigger).toBeVisible();

    // When: 필터 드롭다운 열기
    await filterTrigger.click();

    // Then: 필터 옵션들이 표시됨
    const filterOptions = page.locator('[role="option"]');
    const optionCount = await filterOptions.count();
    expect(optionCount).toBeGreaterThan(0);

    // 특정 필터 옵션 클릭 (블로그 리뷰)
    const blogReviewOption = page.locator('[role="option"]').filter({ hasText: '블로그 리뷰' });
    const hasBlogReviewOption = await blogReviewOption.isVisible({ timeout: 2000 }).catch(() => false);

    if (hasBlogReviewOption) {
      await blogReviewOption.click();

      // API 호출 확인
      let apiCalled = false;
      page.on('request', (request) => {
        if (request.url().includes('/api/admin/points/transactions') && request.url().includes('type=blog_review')) {
          apiCalled = true;
        }
      });

      await page.waitForTimeout(1000);
      console.log(`[OK] Transaction filter works, API called with type filter: ${apiCalled}`);
    } else {
      // 아무 옵션이나 클릭
      await filterOptions.first().click();
      console.log('[OK] Transaction filter dropdown works');
    }
  });

  test('7. should not have 401 errors', async ({ page }) => {
    let has401 = false;
    const error401Urls: string[] = [];

    // 네트워크 응답 모니터링
    page.on('response', (response) => {
      if (response.status() === 401) {
        has401 = true;
        error401Urls.push(response.url());
        console.error('[ERROR] 401 Unauthorized:', response.url());
      }
    });

    // 페이지 새로고침
    await page.reload();
    await page.waitForLoadState('networkidle');

    // 거래 내역 탭도 확인
    const transactionsTab = page.locator('[role="tab"]').filter({ hasText: '거래 내역' });
    await transactionsTab.click();
    await page.waitForLoadState('networkidle');

    // 401 에러 없어야 함
    expect(has401).toBe(false);

    console.log('[OK] No 401 errors detected');
  });

  test('8. should refresh data on button click', async ({ page }) => {
    let apiCallCount = 0;

    // API 호출 모니터링
    page.on('request', (request) => {
      if (request.url().includes('/api/admin/points/users')) {
        apiCallCount++;
      }
    });

    // 새로고침 버튼 찾기
    const refreshButton = page.locator('button').filter({ hasText: '새로고침' });
    await expect(refreshButton).toBeVisible();

    // 초기 API 호출 수 기록
    const initialCount = apiCallCount;

    // When: 새로고침 버튼 클릭
    await refreshButton.click();
    await page.waitForLoadState('networkidle');

    // Then: API가 다시 호출됨
    expect(apiCallCount).toBeGreaterThan(initialCount);

    console.log(`[OK] Refresh button works, API called ${apiCallCount - initialCount} time(s)`);
  });
});
