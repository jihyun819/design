/**
 * Reports Types
 *
 * 관리자용 보고서 뷰 타입
 */

export interface AdminReportView {
  id: string
  user_id: string
  user_name?: string
  payment_id: string
  order_id?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  can_reaccess_until?: string
  created_at: string
  completed_at?: string
  error_message?: string
}
