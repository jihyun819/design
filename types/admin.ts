// 관리자 대시보드 관련 타입 정의

// ============ 통계 (Analytics) ============
export interface DailyStats {
  date: string
  payments: number
  reports_completed: number
  new_users: number
  revenue: number
}

export interface AnalyticsSummary {
  total_users: number
  total_payments: number
  total_revenue: number
  total_reports: number
  pending_reports: number
  average_rating: number
  daily_stats: DailyStats[]
}

// ============ 설정 (Settings) ============
export interface AdminSettings {
  id: string
  key: string
  value: string | number | boolean
  category: 'timer' | 'notification' | 'general'  // 'pricing' 제거 - 상품 관리로 통합
  description?: string
  updated_at: string
}

// PricingSettings 삭제됨 - 이제 product_categories의 상품 가격을 직접 사용
// 관련 코드: app/page.tsx의 ProductPricing 타입, types/landing.ts 참고

// ============ 상품 (Products) ============
export type ProductType = 'individual' | 'package'

// 백엔드 보고서 생성용 섹션 타입
export type SectionType = 'basic' | 'wealth' | 'career' | 'health' | 'love' | 'yearly'

export interface ProductCategory {
  id: string
  name: string
  description?: string | null
  icon_url?: string | null
  display_order: number
  is_active: boolean
  // 가격 관련
  price: number
  discount_price?: number | null
  // 타이머 및 메인 상품
  timer_duration_minutes: number
  is_featured: boolean
  // 백엔드 보고서 생성용 섹션 타입
  section_type?: SectionType | null
  created_at: string
  updated_at: string
}

export interface ProductCategoryFormData {
  name: string
  description?: string | null
  icon_url?: string | null
  display_order?: number
  is_active?: boolean
  // 가격 관련
  price: number
  discount_price?: number | null
  // 타이머 및 메인 상품
  timer_duration_minutes?: number
  is_featured?: boolean
  // 백엔드 보고서 생성용 섹션 타입
  section_type?: SectionType | null
}

// API Response 형식에 맞춘 Product 인터페이스
export interface Product {
  id: string
  name: string
  description?: string
  product_type: ProductType
  price: number
  discount_price: number | null
  is_active: boolean
  categories: ProductCategory[]
  created_at: string
  updated_at: string
}

// API 요청용 폼 데이터
export interface ProductFormData {
  name: string
  description?: string
  product_type: ProductType
  price: number
  discount_price?: number | null
  is_active: boolean
  category_ids: string[]
}

// ============ 선택 질문 (Custom Questions) ============
// 새로운 타입은 types/question.ts에서 import하여 사용
export type {
  QuestionType,
  CustomQuestion,
  QuestionFormData,
  TextConfig,
  NumberConfig,
  DateConfig,
  SelectConfig,
  AnyQuestionConfig,
} from './question'

export { getDefaultConfig, defaultConfigByType } from './question'

// ============ 리뷰 (Reviews) ============
// Review 타입들은 types/review.ts에서 import
export type {
  Review,
  ReviewWithUser,
  ExternalReview,
  ExternalReviewListItem,
  ExternalReviewWithVerification,
} from './review'

// Admin 전용 폼 데이터
export interface ExternalReviewFormData {
  id: string
  status: 'approved' | 'rejected'
  admin_comment?: string
  payback_amount: number
}

// ============ 블로그 (Blog) ============
export interface BlogCategory {
  id: string
  name: string
  slug: string
  description?: string
  order_index: number
  created_at: string
  updated_at: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  content: string // MDX content
  excerpt?: string
  category_id: string
  category?: BlogCategory
  author_id: string
  status: 'draft' | 'published'
  seo_title?: string
  seo_description?: string
  seo_keywords?: string[]
  og_image_url?: string
  published_at?: string
  created_at: string
  updated_at: string
}

export interface BlogPostFormData {
  title: string
  slug: string
  content: string
  excerpt?: string
  category_id: string
  status: 'draft' | 'published'
  seo_title?: string
  seo_description?: string
  seo_keywords?: string[]
  og_image_url?: string
}

// ============ 사용자 (Users) ============
export interface AdminUserView {
  id: string
  email?: string
  name?: string
  phone?: string
  provider?: string
  saju_type?: string // 사주 유형 (종격, 신왕, 신강, 중화 등)
  total_payments: number
  total_amount: number
  total_reports: number
  created_at: string
  last_login_at?: string
}

// ============ 결제 (Payments) ============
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

// ============ 보고서 (Reports) ============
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

// ============ 알림 템플릿 (Notification Templates) ============
export type NotificationType = 'sms' | 'kakao'

export interface NotificationTemplate {
  id: string
  type: NotificationType
  name: string
  template_code?: string // For Kakao
  subject?: string
  content: string
  variables: string[] // e.g., ['{name}', '{url}']
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface NotificationTemplateFormData {
  type: NotificationType
  name: string
  template_code?: string
  subject?: string
  content: string
  variables: string[]
  is_active: boolean
}

// ============ 데이터 테이블 (Data Table) ============
export interface DataTablePagination {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export interface DataTableFilters {
  search?: string
  status?: string
  date_from?: string
  date_to?: string
  [key: string]: string | undefined
}

// ============ 차트 데이터 (Chart Data) ============
export interface ChartDataPoint {
  name: string
  value: number
  label?: string
}

export interface LineChartData {
  date: string
  [key: string]: string | number
}

// ============ AI 지시문 규칙 (AI Instruction Rules) ============
export interface AiInstructionRule {
  id: string
  keyword: string
  instruction: string
  priority: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AiInstructionRuleFormData {
  keyword: string
  instruction: string
  priority?: number
  is_active?: boolean
}

// ============ 리뷰 검증 규칙 (Review Validation Rules) ============
export interface ReviewValidationRule {
  id: string
  target: 'title' | 'content' | 'both'
  keywords: string[]
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description?: string
}

export interface ReviewValidationConfig {
  rules: ReviewValidationRule[]
  pass_criteria?: string
}

// ============ 포인트 관리 (Points) ============
export interface AdminPointUser {
  id: string
  email?: string
  name?: string
  phone?: string
  point_balance: number
  total_earned: number
  total_used: number
  created_at: string
}

export interface AdminPointTransaction {
  id: string
  user_id: string
  user_name?: string
  user_email?: string
  amount: number
  balance_after: number
  transaction_type: string
  description: string
  reference_type?: string
  reference_id?: string
  metadata?: Record<string, unknown>
  created_at: string
}

export interface AdminPointGrantRequest {
  user_id: string
  amount: number
  reason: string
  is_deduction: boolean
}

export interface AdminPointStats {
  total_points_issued: number
  total_points_used: number
  total_points_balance: number
  users_with_points: number
}
