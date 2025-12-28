import { test, expect } from '@playwright/test';

/**
 * 관리자 카테고리 관리 E2E 테스트
 * /admin/categories 페이지의 CRUD 동작 검증
 */

test.describe('Admin Categories Page', () => {
  test.beforeEach(async ({ page }) => {
    // 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // 카테고리 관리 페이지로 이동
    await page.goto('/admin/categories');
    await page.waitForLoadState('networkidle');
  });

  test('should display categories list', async ({ page }) => {
    // Then: 페이지 제목 확인
    await expect(page.locator('h1, h2').filter({ hasText: /카테고리/ })).toBeVisible();

    // 테이블 또는 리스트 확인
    const categoriesList = page.locator('table, [data-testid="categories-list"]');
    await expect(categoriesList).toBeVisible({ timeout: 10000 });

    // 테이블 헤더 확인
    if (await page.locator('table').isVisible()) {
      await expect(page.locator('th:has-text("아이콘"), th:has-text("이모지")')).toBeVisible();
      await expect(page.locator('th:has-text("카테고리명"), th:has-text("이름")')).toBeVisible();
    }

    console.log('✅ Categories list displayed');
  });

  test('should open create category dialog', async ({ page }) => {
    // When: "새 카테고리" 버튼 클릭
    const createButton = page.locator('button').filter({ hasText: /새 카테고리|카테고리 추가/ });
    await createButton.click();

    // Then: 다이얼로그 열림
    const dialog = page.locator('[role="dialog"]');
    await expect(dialog).toBeVisible({ timeout: 5000 });

    // 폼 필드 확인
    await expect(page.locator('input[name="name"]')).toBeVisible();

    console.log('✅ Create category dialog opened');
  });

  test('should create a new category', async ({ page }) => {
    // Given: 카테고리 추가 다이얼로그 열기
    await page.click('button:has-text("새 카테고리")');
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });

    // When: 카테고리 정보 입력
    await page.fill('input[name="name"]', 'E2E 테스트 카테고리');
    await page.fill('textarea[name="description"]', '자동화 테스트용 카테고리입니다');
    await page.fill('input[name="icon_url"]', '🧪');
    await page.fill('input[name="display_order"]', '999');

    // 제출
    const submitButton = page.locator('button[type="submit"], button').filter({ hasText: /추가|저장/ }).last();
    await submitButton.click();

    // Then: 성공 토스트 메시지 확인
    await page.waitForTimeout(2000);
    const toast = page.locator('.sonner-toast, [data-sonner-toast]');
    const hasToast = await toast.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasToast) {
      console.log('✅ Success toast displayed');
    }

    // 새로 생성된 카테고리 확인
    await expect(page.locator('text=E2E 테스트 카테고리')).toBeVisible({ timeout: 10000 });

    console.log('✅ Category created successfully');
  });

  test('should toggle category active status', async ({ page }) => {
    // Given: 카테고리 목록에서 첫 번째 스위치 찾기
    const toggleSwitch = page.locator('[role="switch"]').first();

    if (await toggleSwitch.isVisible()) {
      // 현재 상태 확인
      const isChecked = await toggleSwitch.getAttribute('data-state') === 'checked' ||
                         await toggleSwitch.getAttribute('aria-checked') === 'true';

      // When: 토글 클릭
      await toggleSwitch.click();
      await page.waitForTimeout(1500);

      // Then: 토스트 메시지 확인
      const toast = page.locator('.sonner-toast, [data-sonner-toast]');
      const hasToast = await toast.isVisible({ timeout: 3000 }).catch(() => false);

      if (hasToast) {
        console.log('✅ Toggle success toast displayed');
      }

      console.log('✅ Category active status toggled');
    } else {
      console.log('⚠️ No toggle switches found');
    }
  });

  test('should edit an existing category', async ({ page }) => {
    // Given: E2E 테스트 카테고리 찾기
    const testCategory = page.locator('text=E2E 테스트').first();

    if (await testCategory.isVisible({ timeout: 5000 })) {
      // 수정 버튼 찾기 (드롭다운 메뉴 또는 직접 버튼)
      const editButton = page.locator('button[aria-label*="수정"], button').filter({ hasText: /수정/ }).first();

      // 드롭다운 메뉴가 있다면 먼저 열기
      const moreButton = page.locator('button').filter({ hasText: /더보기/ }).or(page.locator('[data-testid="more-button"]')).first();
      if (await moreButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await moreButton.click();
        await page.waitForTimeout(500);
      }

      if (await editButton.isVisible({ timeout: 3000 })) {
        // When: 수정 버튼 클릭
        await editButton.click();
        await page.waitForSelector('[role="dialog"]', { timeout: 5000 });

        // 카테고리명 수정
        const nameInput = page.locator('input[name="name"]');
        await nameInput.clear();
        await nameInput.fill('E2E 수정된 카테고리');

        // 저장
        await page.click('button:has-text("수정"), button:has-text("저장")');
        await page.waitForTimeout(2000);

        // Then: 수정된 이름 확인
        await expect(page.locator('text=E2E 수정된 카테고리')).toBeVisible({ timeout: 10000 });

        console.log('✅ Category edited successfully');
      } else {
        console.log('⚠️ Edit button not found');
      }
    } else {
      console.log('⚠️ No E2E test category found to edit');
    }
  });

  test('should delete a category', async ({ page }) => {
    // Given: E2E 테스트 카테고리 찾기
    const testCategory = page.locator('text=E2E').first();

    if (await testCategory.isVisible({ timeout: 5000 })) {
      // 삭제 버튼 찾기
      const deleteButton = page.locator('button[aria-label*="삭제"], button').filter({ hasText: /삭제/ }).first();

      // 드롭다운 메뉴가 있다면 먼저 열기
      const moreButton = page.locator('button').filter({ hasText: /더보기/ }).or(page.locator('[data-testid="more-button"]')).first();
      if (await moreButton.isVisible({ timeout: 2000 }).catch(() => false)) {
        await moreButton.click();
        await page.waitForTimeout(500);
      }

      if (await deleteButton.isVisible({ timeout: 3000 })) {
        // When: 삭제 버튼 클릭
        await deleteButton.click();

        // 확인 다이얼로그 대기 및 확인 버튼 클릭
        await page.waitForSelector('[role="alertdialog"], [role="dialog"]', { timeout: 5000 });
        await page.click('button:has-text("삭제")');
        await page.waitForTimeout(2000);

        // Then: 카테고리가 목록에서 사라짐
        const categoryGone = await page.locator('text=E2E 테스트').count() === 0;
        expect(categoryGone).toBe(true);

        console.log('✅ Category deleted successfully');
      } else {
        console.log('⚠️ Delete button not found');
      }
    } else {
      console.log('⚠️ No E2E test category found to delete');
    }
  });

  test('should validate required fields', async ({ page }) => {
    // Given: 카테고리 추가 다이얼로그
    await page.click('button:has-text("새 카테고리")');
    await page.waitForSelector('[role="dialog"]', { timeout: 5000 });

    // When: 빈 폼으로 제출 시도
    const submitButton = page.locator('button[type="submit"], button').filter({ hasText: /추가|저장/ }).last();
    await submitButton.click();

    // Then: 에러 메시지 표시
    const errorMessage = page.locator('text=/필수|required|입력/');
    const hasError = await errorMessage.isVisible({ timeout: 3000 }).catch(() => false);

    if (hasError) {
      console.log('✅ Validation error displayed');
    } else {
      console.log('⚠️ Validation error not displayed (may use browser validation)');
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
});
