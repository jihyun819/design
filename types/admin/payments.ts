/**
 * Payments Types
 *
 * 관리자용 결제 뷰 타입
 */

export interface AdminPaymentView {
  id: string
  user_id: string
  user_name?: string
  user_email?: string
  order_id: string
  amount: number
  status: 'pending' | 'completed' | 'failed' | 'cancelled'
  payment_method?: string
  category_id?: string
  product_name?: string
  created_at: string
  confirmed_at?: string
}
