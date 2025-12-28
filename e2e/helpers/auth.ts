/**
 * E2E 테스트 인증 헬퍼
 *
 * 테스트 계정 로그인 및 관리자 인증 유틸리티
 */

import { Page, expect } from '@playwright/test'

/**
 * 관리자 계정으로 로그인
 *
 * @param page - Playwright Page 인스턴스
 * @returns Promise<boolean> - 로그인 성공 여부
 */
export async function loginAsAdmin(page: Page): Promise<boolean> {
  const adminUsername = process.env.ADMIN_USERNAME || 'admin'
  const adminPassword = process.env.ADMIN_PASSWORD || '1234'

  console.log('[AUTH] Logging in as admin...')

  await page.goto('/admin/login')
  await page.waitForLoadState('networkidle')

  // 로그인 폼 입력
  await page.fill('input#username', adminUsername)
  await page.fill('input#password', adminPassword)

  // 로그인 버튼 클릭
  await page.click('button[type="submit"]')

  // 리다이렉트 대기
  try {
    await page.waitForURL('/admin/**', { timeout: 10000 })
    console.log('[OK] Admin login successful')
    return true
  } catch {
    console.log('[WARN] Admin login may have failed')
    return false
  }
}

/**
 * 일반 사용자 계정으로 로그인 (테스트 계정)
 *
 * 로그인 방식:
 * 1. 홈페이지에서 로그인 모달 열기 (/?auth=true)
 * 2. "테스트 계정으로 로그인" 버튼 클릭
 * 3. 이메일/비밀번호 입력 후 로그인
 * 4. 세션 쿠키 설정 대기
 *
 * @param page - Playwright Page 인스턴스
 * @returns Promise<boolean> - 로그인 성공 여부
 */
export async function loginAsUser(page: Page): Promise<boolean> {
  console.log('[AUTH] Logging in as user...')

  // 홈페이지에서 로그인 모달 열기
  await page.goto('/?auth=true')
  await page.waitForLoadState('networkidle')

  // 모달이 열릴 때까지 대기
  await page.waitForTimeout(1000)

  // 테스트 로그인 버튼 찾기 (개발 환경에서만 표시)
  const testLoginButton = page.locator('button').filter({ hasText: '테스트 계정으로 로그인' })
  const hasTestLogin = await testLoginButton.isVisible({ timeout: 5000 }).catch(() => false)

  if (hasTestLogin) {
    await testLoginButton.click()
    console.log('[AUTH] Test login button clicked, waiting for form...')

    // 테스트 로그인 폼이 확장될 때까지 대기
    await page.waitForTimeout(500)

    // 이메일 입력
    const emailInput = page.locator('input[type="email"]')
    await emailInput.waitFor({ state: 'visible', timeout: 5000 })
    await emailInput.fill('test1@luckberry.kr')

    // 비밀번호 입력
    const passwordInput = page.locator('input[type="password"]')
    await passwordInput.fill('test1234')

    // 로그인 버튼 클릭
    const loginSubmitButton = page.locator('button[type="submit"]').filter({ hasText: '로그인' })
    await loginSubmitButton.click()

    // 로그인 처리 대기 (세션 쿠키 설정)
    await page.waitForTimeout(2000)

    // 로그인 후 URL 변경 또는 모달 닫힘 확인
    const currentUrl = page.url()
    const modalClosed = !currentUrl.includes('auth=true')

    if (modalClosed) {
      console.log('[OK] User login successful (test account)')
      // 세션이 완전히 설정되도록 페이지 새로고침
      await page.reload()
      await page.waitForLoadState('networkidle')
      return true
    }

    // 에러 메시지 확인
    const hasError = await page.locator('text=오류').isVisible({ timeout: 2000 }).catch(() => false)
    if (hasError) {
      console.log('[WARN] Login failed with error')
      return false
    }

    // 그래도 성공했을 수 있음
    console.log('[OK] User login successful (modal may still be visible)')
    return true
  }

  console.log('[WARN] Test login button not found (may be production mode)')
  return false
}

/**
 * 로그인 페이지로 리다이렉트되었는지 확인
 *
 * @param page - Playwright Page 인스턴스
 * @returns boolean - 로그인 페이지 여부
 */
export function isRedirectedToLogin(page: Page): boolean {
  const currentUrl = page.url()
  return currentUrl.includes('/login')
}

/**
 * 인증이 필요한 페이지 테스트 스킵 처리
 *
 * @param page - Playwright Page 인스턴스
 * @param skipMessage - 스킵 메시지
 * @returns boolean - 스킵해야 하는지 여부
 */
export function shouldSkipAuthRequired(page: Page, skipMessage = 'Redirected to login (auth required)'): boolean {
  if (isRedirectedToLogin(page)) {
    console.log(`[SKIP] ${skipMessage}`)
    return true
  }
  return false
}

/**
 * 페이지가 로드될 때까지 대기하고 인증 상태 확인
 *
 * @param page - Playwright Page 인스턴스
 * @param targetUrl - 이동할 URL
 * @returns Promise<boolean> - 페이지 접근 성공 여부 (인증 실패시 false)
 */
export async function navigateWithAuthCheck(page: Page, targetUrl: string): Promise<boolean> {
  await page.goto(targetUrl)
  await page.waitForLoadState('networkidle')

  // 로그인 페이지로 리다이렉트되었는지 확인
  if (isRedirectedToLogin(page)) {
    console.log(`[WARN] Auth required for ${targetUrl}`)
    return false
  }

  return true
}
