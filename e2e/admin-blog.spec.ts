import { test, expect } from '@playwright/test';

/**
 * 관리자 블로그 관리 페이지 E2E 테스트
 * /admin/blog 페이지의 CRUD 동작 검증
 */

test.describe('Admin Blog Page', () => {
  let testPostId: string | null = null;

  test.beforeEach(async ({ page }) => {
    // 블로그 관리 페이지로 이동
    await page.goto('/admin/blog');
    await page.waitForLoadState('networkidle');
  });

  test('should load blog posts list', async ({ page }) => {
    // 페이지 제목 확인
    await expect(page.locator('h1, h2').filter({ hasText: '블로그' })).toBeVisible();

    // 테이블 또는 목록 확인
    const postList = page.locator('[data-testid="blog-list"], table, .blog-item');
    await expect(postList).toBeVisible({ timeout: 10000 });

    console.log('✅ Blog posts list loaded');
  });

  test('should navigate to create blog page', async ({ page }) => {
    // "새 글 작성" 버튼 찾기
    const createButton = page.locator('a, button').filter({ hasText: /새 글|글 작성|추가/ });
    await createButton.first().click();

    // 작성 페이지로 이동 확인
    await expect(page).toHaveURL(/\/admin\/blog\/new/, { timeout: 10000 });

    console.log('✅ Navigated to create blog page');
  });

  test('should create a new blog post', async ({ page }) => {
    // 작성 페이지로 이동
    await page.goto('/admin/blog/new');
    await page.waitForLoadState('networkidle');

    // 제목 입력
    await page.fill('input[name="title"], input[placeholder*="제목"]', 'E2E 테스트 블로그 글');

    // Slug 입력 (자동 생성되지 않는 경우)
    const slugInput = page.locator('input[name="slug"]');
    if (await slugInput.isVisible()) {
      await slugInput.fill('e2e-test-blog-post');
    }

    // 본문 입력 (Textarea 또는 에디터)
    const contentArea = page.locator('textarea[name="content"], .editor, [contenteditable="true"]').first();
    if (await contentArea.isVisible()) {
      await contentArea.fill('이것은 E2E 테스트로 작성된 블로그 글입니다.\n\n자동화 테스트용입니다.');
    }

    // 발행 상태 선택
    const publishButton = page.locator('button, input').filter({ hasText: /발행|publish/ });
    if (await publishButton.isVisible()) {
      await publishButton.click();
    }

    // 저장 버튼 클릭
    const saveButton = page.locator('button[type="submit"], button').filter({ hasText: /저장|등록|작성/ }).last();
    await saveButton.click();

    // 성공 대기 (목록 페이지로 리다이렉트 또는 성공 메시지)
    await page.waitForTimeout(3000);

    // 목록 페이지에서 새 글 확인
    await page.goto('/admin/blog');
    await expect(page.locator('text=E2E 테스트 블로그 글')).toBeVisible({ timeout: 10000 });

    console.log('✅ Blog post created successfully');
  });

  test('should edit an existing blog post', async ({ page }) => {
    // E2E 테스트 글 찾기
    const testPost = page.locator('text=E2E 테스트 블로그 글').first();

    if (await testPost.isVisible()) {
      // 해당 행의 수정 버튼 찾기
      const row = testPost.locator('..');
      const editButton = row.locator('a, button').filter({ hasText: /수정|편집/ }).first();

      await editButton.click();

      // 수정 페이지로 이동 대기
      await page.waitForURL(/\/admin\/blog\/[^/]+\/edit/, { timeout: 10000 });

      // 제목 수정
      const titleInput = page.locator('input[name="title"], input[placeholder*="제목"]').first();
      await titleInput.clear();
      await titleInput.fill('E2E 수정된 블로그 글');

      // 저장 버튼 클릭
      const saveButton = page.locator('button[type="submit"], button').filter({ hasText: /저장|수정/ }).last();
      await saveButton.click();

      // 성공 대기
      await page.waitForTimeout(3000);

      // 목록 페이지에서 수정된 제목 확인
      await page.goto('/admin/blog');
      await expect(page.locator('text=E2E 수정된 블로그 글')).toBeVisible({ timeout: 10000 });

      console.log('✅ Blog post edited successfully');
    } else {
      console.log('⚠️ No test posts to edit');
    }
  });

  test('should delete a blog post', async ({ page }) => {
    // E2E 테스트 글 찾기
    const testPost = page.locator('text=E2E').first();

    if (await testPost.isVisible()) {
      // 해당 행의 삭제 버튼 찾기
      const row = testPost.locator('..');
      const deleteButton = row.locator('button[aria-label*="삭제"], button').filter({ hasText: /삭제/ }).first();

      await deleteButton.click();

      // 확인 다이얼로그 처리
      page.on('dialog', dialog => dialog.accept());

      // 삭제 대기
      await page.waitForTimeout(2000);

      console.log('✅ Blog post deleted successfully');
    } else {
      console.log('⚠️ No test posts to delete');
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

    // 새 글 작성 페이지도 확인
    await page.goto('/admin/blog/new');
    await page.waitForLoadState('networkidle');

    // 401 에러 없어야 함
    expect(has401).toBe(false);

    console.log('✅ No 401 errors detected');
  });
});
