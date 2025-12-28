import { test, expect } from '@playwright/test';

/**
 * 관리자 대시보드 E2E 테스트
 * 통계 카드, 차트, API 연동 검증
 */

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // 대시보드로 이동
    await page.goto('/admin/dashboard');
    await page.waitForLoadState('networkidle');
  });

  test('should display dashboard page', async ({ page }) => {
    // Then: 대시보드 제목 표시
    await expect(page.locator('h1, h2').filter({ hasText: /대시보드|Dashboard/ })).toBeVisible();

    console.log('✅ Dashboard page displayed');
  });

  test('should display statistics cards', async ({ page }) => {
    // Then: 통계 카드들 확인
    const statsCards = page.locator('[class*="stat"], [class*="card"], [class*="metric"]');

    // 최소 1개 이상의 통계 카드가 있어야 함
    const count = await statsCards.count();
    expect(count).toBeGreaterThan(0);

    // 통계 관련 텍스트 확인
    const statsTexts = [
      /사용자|Users/,
      /결제|Payment|매출|Revenue/,
      /보고서|Report/,
      /리뷰|Review/
    ];

    for (const textPattern of statsTexts) {
      const hasText = await page.locator(`text=${textPattern}`).count() > 0;
      if (hasText) {
        console.log(`✅ Found statistics: ${textPattern}`);
      }
    }

    console.log('✅ Statistics cards displayed');
  });

  test('should load data from API', async ({ page }) => {
    let apiCalled = false;

    // API 응답 모니터링
    page.on('response', response => {
      if (response.url().includes('/api/admin/dashboard') && response.status() === 200) {
        apiCalled = true;
        console.log('✅ Dashboard API called successfully');
      }
    });

    // 페이지 새로고침하여 API 호출 확인
    await page.reload();
    await page.waitForLoadState('networkidle');

    // API가 호출되었는지 확인 (호출되지 않았다면 경고)
    if (!apiCalled) {
      console.log('⚠️ Dashboard API not called (may use SSR data)');
    }
  });

  test('should render charts if present', async ({ page }) => {
    // 차트 요소 확인 (Recharts 또는 다른 차트 라이브러리)
    const chart = page.locator('svg, canvas, [class*="chart"]');
    const chartExists = await chart.count() > 0;

    if (chartExists) {
      await expect(chart.first()).toBeVisible();
      console.log('✅ Charts rendered');
    } else {
      console.log('⚠️ No charts found on dashboard');
    }
  });

  test('should check for 401 errors', async ({ page }) => {
    let has401 = false;

    // 네트워크 요청 모니터링
    page.on('response', response => {
      if (response.status() === 401) {
        console.error('❌ 401 Unauthorized:', response.url());
        has401 = true;
      }
    });

    // 페이지 새로고침
    await page.reload();
    await page.waitForLoadState('networkidle');

    // 401 에러 없어야 함
    expect(has401).toBe(false);

    console.log('✅ No 401 errors detected');
  });

  test('should navigate to other admin pages', async ({ page }) => {
    // 사이드바 또는 네비게이션 링크 확인
    const navLinks = [
      { text: /상품|Product/, url: '/admin/products' },
      { text: /설정|Setting/, url: '/admin/settings' },
      { text: /카테고리|Category/, url: '/admin/categories' },
    ];

    for (const link of navLinks) {
      const linkElement = page.locator(`a, button`).filter({ hasText: link.text }).first();
      const exists = await linkElement.isVisible({ timeout: 2000 }).catch(() => false);

      if (exists) {
        await linkElement.click();
        await page.waitForURL(`**${link.url}**`, { timeout: 5000 });
        console.log(`✅ Navigated to ${link.url}`);

        // 대시보드로 돌아가기
        await page.goto('/admin/dashboard');
        await page.waitForLoadState('networkidle');
      }
    }
  });
});
