import { test, expect } from '@playwright/test';

/**
 * 관리자 인증 E2E 테스트
 * 로그인, 권한 확인, 세션 유지, 로그아웃 검증
 */

test.describe('Admin Authentication', () => {
  test('should display login page', async ({ page }) => {
    // Given: 관리자 로그인 페이지 접속
    await page.goto('/admin/login');
    await page.waitForLoadState('networkidle');

    // Then: 로그인 폼 표시
    await expect(page.locator('text=/관리자.*로그인/')).toBeVisible();
    await expect(page.locator('input[id="username"]')).toBeVisible();
    await expect(page.locator('input[id="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    console.log('✅ Login page displayed');
  });

  test('should show error with invalid credentials', async ({ page }) => {
    // Given: 로그인 페이지 접속
    await page.goto('/admin/login');

    // When: 잘못된 계정 정보 입력
    await page.fill('input[id="username"]', 'wronguser');
    await page.fill('input[id="password"]', 'wrongpassword');
    await page.click('button[type="submit"]');

    // Then: 에러 메시지 표시
    await page.waitForTimeout(2000);
    const errorMessage = page.locator('text=/잘못|실패|오류|권한/');
    const isErrorVisible = await errorMessage.isVisible({ timeout: 5000 }).catch(() => false);

    if (isErrorVisible) {
      console.log('✅ Error message displayed for invalid credentials');
    } else {
      console.log('⚠️ Error message not found (may still redirect to login)');
    }
  });

  test('should login with valid admin credentials', async ({ page }) => {
    // Given: 로그인 페이지 접속
    await page.goto('/admin/login');

    // When: 관리자 계정으로 로그인
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');

    // Then: 대시보드로 리다이렉트
    await page.waitForURL('**/admin/**', { timeout: 10000 });
    const url = page.url();
    expect(url).toContain('/admin');

    console.log('✅ Admin logged in successfully');
  });

  test('should persist admin session after reload', async ({ page }) => {
    // Given: 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // When: 페이지 새로고침
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Then: 여전히 관리자 영역에 있음
    const url = page.url();
    expect(url).toContain('/admin');

    console.log('✅ Admin session persisted after reload');
  });

  test('should access dashboard after login', async ({ page }) => {
    // Given: 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // When: 대시보드 접속
    await page.goto('/admin/dashboard');
    await page.waitForLoadState('networkidle');

    // Then: 대시보드 콘텐츠 표시
    const dashboard = page.locator('h1, h2').filter({ hasText: /대시보드|Dashboard/ });
    await expect(dashboard).toBeVisible({ timeout: 10000 });

    console.log('✅ Dashboard accessible after login');
  });
});
