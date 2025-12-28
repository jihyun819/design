/**
 * Users Types
 *
 * 관리자용 사용자 뷰 타입
 */

export interface AdminUserView {
  id: string
  email?: string
  name?: string
  phone?: string
  provider?: string
  total_payments: number
  total_amount?: number
  total_reports: number
  created_at: string
  last_login_at?: string
  saju_type?: string // 사주 유형 (신약/중화신약/중화/중화신강/신왕/종격)
}
