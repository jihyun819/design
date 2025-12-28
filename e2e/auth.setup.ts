import { test as setup, expect } from '@playwright/test';

/**
 * 관리자 로그인 설정
 * 모든 테스트 전에 실행되어 인증 상태를 저장합니다.
 */

const authFile = 'playwright/.auth/admin.json';

setup('authenticate as admin', async ({ page }) => {
  // 환경변수에서 관리자 아이디와 비밀번호 읽기
  const adminUsername = process.env.ADMIN_USERNAME || 'admin';
  const adminPassword = process.env.ADMIN_PASSWORD || '1234';

  console.log(`🔐 Authenticating as: ${adminUsername}`);

  // 관리자 로그인 페이지로 이동
  await page.goto('/admin/login');

  // 로그인 폼 작성
  await page.fill('input#username', adminUsername);
  await page.fill('input#password', adminPassword);

  // 로그인 버튼 클릭
  await page.click('button[type="submit"]');

  // 로그인 성공 대기 (리다이렉트 또는 성공 메시지)
  await page.waitForURL('/admin/**', { timeout: 10000 });

  // 쿠키 확인
  const cookies = await page.context().cookies();
  const adminCookie = cookies.find(c => c.name === 'admin_session');

  if (adminCookie) {
    console.log('✅ Admin session cookie found');
  } else {
    console.warn('⚠️ Admin session cookie not found');
  }

  // 인증 상태 저장
  await page.context().storageState({ path: authFile });

  console.log('✅ Authentication successful');
});
