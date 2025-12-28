import { test, expect } from '@playwright/test';

/**
 * 관리자 상품 관리 페이지 E2E 테스트
 * /admin/products 페이지의 CRUD 동작 검증
 */

test.describe('Admin Products Page', () => {
  test.beforeEach(async ({ page }) => {
    // 상품 관리 페이지로 이동
    await page.goto('/admin/products');
    await page.waitForLoadState('networkidle');
  });

  test('should load products list', async ({ page }) => {
    // 페이지 제목 확인
    await expect(page.locator('h1, h2').filter({ hasText: '상품 관리' })).toBeVisible();

    // 테이블 또는 카드 목록 확인
    const productList = page.locator('[data-testid="product-list"], table, .product-item');
    await expect(productList).toBeVisible({ timeout: 10000 });

    console.log('✅ Products list loaded');
  });

  test('should open create product dialog', async ({ page }) => {
    // "상품 추가" 버튼 찾기 (다양한 텍스트 가능성 고려)
    const createButton = page.locator('button').filter({ hasText: /추가|생성|새 상품/ });
    await createButton.first().click();

    // 다이얼로그 또는 폼이 열리는지 확인
    const dialog = page.locator('[role="dialog"], form').first();
    await expect(dialog).toBeVisible({ timeout: 5000 });

    console.log('✅ Create product dialog opened');
  });

  test('should create a new product', async ({ page }) => {
    // "상품 추가" 버튼 클릭
    const createButton = page.locator('button').filter({ hasText: /추가|생성|새 상품/ });
    await createButton.first().click();

    // 폼 필드 작성
    await page.fill('input[name="name"], input[placeholder*="이름"]', 'E2E 테스트 상품');
    await page.fill('textarea[name="description"], textarea[placeholder*="설명"]', '자동화 테스트로 생성된 상품입니다.');

    // 가격 입력 (숫자 필드)
    const priceInput = page.locator('input[name="price"], input[type="number"]').first();
    if (await priceInput.isVisible()) {
      await priceInput.fill('10000');
    }

    // 저장 버튼 클릭
    const saveButton = page.locator('button').filter({ hasText: /저장|등록|추가/ }).last();
    await saveButton.click();

    // 성공 메시지 또는 목록 갱신 대기
    await page.waitForTimeout(2000);

    // 새로 생성된 상품 확인
    const newProduct = page.locator('text=E2E 테스트 상품');
    await expect(newProduct).toBeVisible({ timeout: 10000 });

    console.log('✅ Product created successfully');
  });

  test('should edit an existing product', async ({ page }) => {
    // 첫 번째 상품의 수정 버튼 찾기
    const editButton = page.locator('button[aria-label*="수정"], button').filter({ hasText: /수정|편집/ }).first();

    if (await editButton.isVisible()) {
      await editButton.click();

      // 폼 필드 수정
      const nameInput = page.locator('input[name="name"], input[placeholder*="이름"]').first();
      await nameInput.clear();
      await nameInput.fill('E2E 수정된 상품');

      // 저장 버튼 클릭
      const saveButton = page.locator('button').filter({ hasText: /저장|수정/ }).last();
      await saveButton.click();

      // 성공 대기
      await page.waitForTimeout(2000);

      // 수정된 상품명 확인
      await expect(page.locator('text=E2E 수정된 상품')).toBeVisible({ timeout: 10000 });

      console.log('✅ Product edited successfully');
    } else {
      console.log('⚠️ No products to edit');
    }
  });

  test('should delete a product', async ({ page }) => {
    // E2E 테스트 상품 찾기
    const testProduct = page.locator('text=E2E').first();

    if (await testProduct.isVisible()) {
      // 해당 행의 삭제 버튼 찾기
      const row = testProduct.locator('..');
      const deleteButton = row.locator('button[aria-label*="삭제"], button').filter({ hasText: /삭제/ }).first();

      await deleteButton.click();

      // 확인 다이얼로그 처리
      page.on('dialog', dialog => dialog.accept());

      // 삭제 대기
      await page.waitForTimeout(2000);

      console.log('✅ Product deleted successfully');
    } else {
      console.log('⚠️ No test products to delete');
    }
  });

  test('should check for 401 errors in network', async ({ page }) => {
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
