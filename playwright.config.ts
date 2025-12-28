import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright 설정
 * 관리자 페이지 E2E 테스트용
 */
export default defineConfig({
  testDir: './e2e',

  // 타임아웃 설정
  timeout: 60000,
  expect: {
    timeout: 10000
  },

  // 테스트 실행 설정
  fullyParallel: false, // 순차 실행 (로그인 세션 공유)
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1, // 단일 워커 (쿠키 공유)

  // 리포터 설정
  reporter: 'html',

  // 공통 설정
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  // 프로젝트별 브라우저 설정
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  // 개발 서버 설정 (테스트 전 자동 시작)
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
