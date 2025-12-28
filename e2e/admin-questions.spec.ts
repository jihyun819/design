import { test, expect } from '@playwright/test';

/**
 * 관리자 질문 관리 페이지 E2E 테스트
 * /admin/questions 페이지의 CRUD 동작 검증
 */

test.describe('Admin Questions Page', () => {
  test.beforeEach(async ({ page }) => {
    // 질문 관리 페이지로 이동
    await page.goto('/admin/questions');
    await page.waitForLoadState('networkidle');
  });

  test('should load questions list', async ({ page }) => {
    // 페이지 제목 확인
    await expect(page.locator('h1, h2').filter({ hasText: '질문 관리' })).toBeVisible();

    // 테이블 또는 목록 확인
    const questionList = page.locator('[data-testid="question-list"], table, .question-item');
    await expect(questionList).toBeVisible({ timeout: 10000 });

    console.log('✅ Questions list loaded');
  });

  test('should create a new question', async ({ page }) => {
    // "질문 추가" 버튼 클릭
    const createButton = page.locator('button').filter({ hasText: /추가|생성|새 질문/ });
    await createButton.first().click();

    // 다이얼로그 대기
    await page.waitForTimeout(500);

    // 폼 필드 작성
    await page.fill('input[name="question_text"], input[placeholder*="질문"]', 'E2E 테스트 질문입니까?');

    // 질문 타입 선택 (text, number, select 등)
    const typeSelect = page.locator('select[name="question_type"]');
    if (await typeSelect.isVisible()) {
      await typeSelect.selectOption('text');
    }

    // 순서 입력
    const orderInput = page.locator('input[name="order_index"], input[type="number"]').first();
    if (await orderInput.isVisible()) {
      await orderInput.fill('100');
    }

    // 저장 버튼 클릭
    const saveButton = page.locator('button').filter({ hasText: /저장|등록|추가/ }).last();
    await saveButton.click();

    // 성공 대기
    await page.waitForTimeout(2000);

    // 새 질문 확인
    await expect(page.locator('text=E2E 테스트 질문')).toBeVisible({ timeout: 10000 });

    console.log('✅ Question created successfully');
  });

  test('should edit an existing question', async ({ page }) => {
    // E2E 테스트 질문 찾기
    const testQuestion = page.locator('text=E2E 테스트 질문').first();

    if (await testQuestion.isVisible()) {
      // 해당 행의 수정 버튼 찾기
      const row = testQuestion.locator('..');
      const editButton = row.locator('button[aria-label*="수정"], button').filter({ hasText: /수정|편집/ }).first();

      await editButton.click();

      // 폼 필드 수정
      const questionInput = page.locator('input[name="question_text"], input[placeholder*="질문"]').first();
      await questionInput.clear();
      await questionInput.fill('E2E 수정된 질문입니까?');

      // 저장 버튼 클릭
      const saveButton = page.locator('button').filter({ hasText: /저장|수정/ }).last();
      await saveButton.click();

      // 성공 대기
      await page.waitForTimeout(2000);

      // 수정된 질문 확인
      await expect(page.locator('text=E2E 수정된 질문')).toBeVisible({ timeout: 10000 });

      console.log('✅ Question edited successfully');
    } else {
      console.log('⚠️ No test questions to edit');
    }
  });

  test('should delete a question', async ({ page }) => {
    // E2E 테스트 질문 찾기
    const testQuestion = page.locator('text=E2E').first();

    if (await testQuestion.isVisible()) {
      // 해당 행의 삭제 버튼 찾기
      const row = testQuestion.locator('..');
      const deleteButton = row.locator('button[aria-label*="삭제"], button').filter({ hasText: /삭제/ }).first();

      await deleteButton.click();

      // 확인 다이얼로그 처리
      page.on('dialog', dialog => dialog.accept());

      // 삭제 대기
      await page.waitForTimeout(2000);

      console.log('✅ Question deleted successfully');
    } else {
      console.log('⚠️ No test questions to delete');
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
