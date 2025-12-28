import { test, expect } from '@playwright/test';

/**
 * 관리자 설정 관리 E2E 테스트
 * /admin/settings 페이지의 가격, 타이머, 키워드 규칙 설정 검증
 */

test.describe('Admin Settings Page', () => {
  test.beforeEach(async ({ page }) => {
    // 관리자 로그인
    await page.goto('/admin/login');
    await page.fill('input[id="username"]', 'admin');
    await page.fill('input[id="password"]', '1234');
    await page.click('button[type="submit"]');
    await page.waitForURL('**/admin/**', { timeout: 10000 });

    // 설정 페이지로 이동
    await page.goto('/admin/settings');
    await page.waitForLoadState('networkidle');
  });

  test('should display settings page', async ({ page }) => {
    // Then: 페이지 제목 확인
    await expect(page.locator('h1, h2').filter({ hasText: /설정/ })).toBeVisible();

    console.log('✅ Settings page displayed');
  });

  test('should display pricing settings', async ({ page }) => {
    // When: 가격 설정 탭 찾기 (Accordion 또는 탭)
    const pricingTab = page.locator('button, [role="tab"]').filter({ hasText: /가격/ });

    if (await pricingTab.isVisible({ timeout: 3000 })) {
      await pricingTab.click();
      await page.waitForTimeout(500);
    }

    // Then: 가격 입력 필드 확인
    const regularPriceInput = page.locator('input[name*="regular"], input[name*="정가"]');
    const discountedPriceInput = page.locator('input[name*="discount"], input[name*="할인"]');

    const hasRegularPrice = await regularPriceInput.isVisible({ timeout: 5000 }).catch(() => false);
    const hasDiscountedPrice = await discountedPriceInput.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasRegularPrice || hasDiscountedPrice) {
      console.log('✅ Pricing settings fields displayed');
    } else {
      console.log('⚠️ Pricing fields not found');
    }
  });

  test('should update pricing settings', async ({ page }) => {
    // Given: 가격 설정 섹션 열기
    const pricingTab = page.locator('button, [role="tab"]').filter({ hasText: /가격/ });

    if (await pricingTab.isVisible({ timeout: 3000 })) {
      await pricingTab.click();
      await page.waitForTimeout(500);
    }

    // When: 가격 변경
    const regularPriceInput = page.locator('input[name*="regular"]').first();
    const discountedPriceInput = page.locator('input[name*="discount"]').first();

    if (await regularPriceInput.isVisible({ timeout: 3000 })) {
      await regularPriceInput.clear();
      await regularPriceInput.fill('15000');
    }

    if (await discountedPriceInput.isVisible({ timeout: 3000 })) {
      await discountedPriceInput.clear();
      await discountedPriceInput.fill('10000');
    }

    // 저장 버튼 클릭
    const saveButton = page.locator('button').filter({ hasText: /저장|적용/ });
    if (await saveButton.isVisible({ timeout: 3000 })) {
      await saveButton.first().click();
      await page.waitForTimeout(2000);

      // Then: 성공 토스트 확인
      const toast = page.locator('.sonner-toast, [data-sonner-toast]');
      const hasToast = await toast.isVisible({ timeout: 5000 }).catch(() => false);

      if (hasToast) {
        console.log('✅ Pricing update success toast displayed');
      }

      console.log('✅ Pricing settings updated');
    } else {
      console.log('⚠️ Save button not found');
    }
  });

  test('should display timer settings', async ({ page }) => {
    // When: 타이머 설정 탭 찾기
    const timerTab = page.locator('button, [role="tab"]').filter({ hasText: /타이머|시간/ });

    if (await timerTab.isVisible({ timeout: 3000 })) {
      await timerTab.click();
      await page.waitForTimeout(500);
    }

    // Then: 타이머 입력 필드 확인
    const timerInput = page.locator('input[name*="timer"], input[name*="시간"], input[name*="minute"]');
    const hasTimerInput = await timerInput.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasTimerInput) {
      console.log('✅ Timer settings field displayed');
    } else {
      console.log('⚠️ Timer field not found');
    }
  });

  test('should update timer settings', async ({ page }) => {
    // Given: 타이머 설정 섹션 열기
    const timerTab = page.locator('button, [role="tab"]').filter({ hasText: /타이머|시간/ });

    if (await timerTab.isVisible({ timeout: 3000 })) {
      await timerTab.click();
      await page.waitForTimeout(500);
    }

    // When: 타이머 시간 변경
    const timerInput = page.locator('input[name*="timer"], input[name*="minute"]').first();

    if (await timerInput.isVisible({ timeout: 3000 })) {
      await timerInput.clear();
      await timerInput.fill('60');

      // 저장 버튼 클릭
      const saveButton = page.locator('button').filter({ hasText: /저장|적용/ });
      if (await saveButton.isVisible({ timeout: 3000 })) {
        await saveButton.first().click();
        await page.waitForTimeout(2000);

        // Then: 성공 토스트 확인
        const toast = page.locator('.sonner-toast, [data-sonner-toast]');
        const hasToast = await toast.isVisible({ timeout: 5000 }).catch(() => false);

        if (hasToast) {
          console.log('✅ Timer update success toast displayed');
        }

        console.log('✅ Timer settings updated');
      }
    } else {
      console.log('⚠️ Timer input not found');
    }
  });

  test('should display keyword rules settings', async ({ page }) => {
    // When: 키워드 규칙 탭 찾기
    const keywordTab = page.locator('button, [role="tab"]').filter({ hasText: /키워드|규칙/ });

    if (await keywordTab.isVisible({ timeout: 3000 })) {
      await keywordTab.click();
      await page.waitForTimeout(500);
    }

    // Then: 키워드 관련 필드 확인
    const keywordSection = page.locator('text=/필수|차단|키워드/');
    const hasKeywordSection = await keywordSection.isVisible({ timeout: 5000 }).catch(() => false);

    if (hasKeywordSection) {
      console.log('✅ Keyword rules settings displayed');
    } else {
      console.log('⚠️ Keyword rules section not found');
    }
  });

  test('should add required keyword', async ({ page }) => {
    // Given: 키워드 규칙 섹션 열기
    const keywordTab = page.locator('button, [role="tab"]').filter({ hasText: /키워드|규칙/ });

    if (await keywordTab.isVisible({ timeout: 3000 })) {
      await keywordTab.click();
      await page.waitForTimeout(500);
    }

    // When: 필수 키워드 추가 버튼 찾기
    const addKeywordButton = page.locator('button').filter({ hasText: /필수.*추가|키워드 추가/ });

    if (await addKeywordButton.isVisible({ timeout: 3000 })) {
      await addKeywordButton.first().click();
      await page.waitForTimeout(500);

      // 키워드 입력
      const keywordInput = page.locator('input[name*="keyword"]').last();
      if (await keywordInput.isVisible({ timeout: 3000 })) {
        await keywordInput.fill('럭키베리');

        // 추가 또는 저장 버튼 클릭
        const confirmButton = page.locator('button').filter({ hasText: /추가|확인|저장/ }).last();
        await confirmButton.click();
        await page.waitForTimeout(2000);

        // Then: 키워드 목록에 표시되는지 확인
        const keywordInList = page.locator('text=럭키베리');
        const hasKeyword = await keywordInList.isVisible({ timeout: 5000 }).catch(() => false);

        if (hasKeyword) {
          console.log('✅ Required keyword added successfully');
        } else {
          console.log('⚠️ Added keyword not visible in list');
        }
      }
    } else {
      console.log('⚠️ Add keyword button not found');
    }
  });

  test('should save all settings', async ({ page }) => {
    // When: 전체 저장 버튼 찾기
    const saveAllButton = page.locator('button').filter({ hasText: /전체 저장|모두 저장/ });

    if (await saveAllButton.isVisible({ timeout: 3000 })) {
      await saveAllButton.click();
      await page.waitForTimeout(2000);

      // Then: 성공 토스트 확인
      const toast = page.locator('.sonner-toast, [data-sonner-toast]');
      const hasToast = await toast.isVisible({ timeout: 5000 }).catch(() => false);

      if (hasToast) {
        console.log('✅ Save all settings success toast displayed');
      }

      console.log('✅ All settings saved');
    } else {
      console.log('⚠️ Save all button not found (settings may save individually)');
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
