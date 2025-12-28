/**
 * 외부 리뷰 관련 유틸리티 함수 및 타입
 */

export type VerificationStatus = 'verified' | 'manual_review' | 'pending_verification'

export interface KeywordRule {
  id: string
  target: 'title' | 'content' | 'both'
  keywords: string[]
  condition: 'any_required' | 'all_required' | 'any_optional' | 'none'
  description: string
}

export interface ExternalReview {
  id: string
  report_id: string | null
  blog_url: string
  title: string
  keyword_matched: string[]
  status: 'pending' | 'pending_verification' | 'verified' | 'manual_review' | 'approved' | 'rejected'
  payback_amount: number | null
  payback_status: 'pending' | 'paid' | null
  admin_comment: string
  created_at: string
  verified_at: string | null
}

export interface ExternalReviewFormProps {
  reportId?: string  // 선택적 - 보고서 없이도 외부 리뷰 제출 가능
  onSuccess?: () => void
}

/**
 * 타겟 라벨 변환
 */
export function getTargetLabel(target: string): string {
  switch (target) {
    case 'title': return '제목'
    case 'content': return '본문'
    case 'both': return '제목 또는 본문'
    default: return target
  }
}

/**
 * 조건 라벨 및 스타일 변환
 */
export function getConditionInfo(condition: string): {
  label: string
  color: string
  bgColor: string
  borderColor: string
} {
  switch (condition) {
    case 'any_required':
      return { label: '필수', color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30' }
    case 'all_required':
      return { label: '모두 필수', color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30' }
    case 'any_optional':
      return { label: '권장', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/30' }
    case 'none':
      return { label: '제외', color: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30' }
    default:
      return { label: condition, color: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30' }
  }
}

/**
 * 상태 라벨 및 스타일 변환
 */
export function getStatusInfo(status: ExternalReview['status']): {
  label: string
  color: string
  bgColor: string
  borderColor: string
  icon: string
} {
  switch (status) {
    case 'pending':
      return { label: '대기 중', color: 'text-gray-400', bgColor: 'bg-gray-500/10', borderColor: 'border-gray-500/30', icon: '' }
    case 'pending_verification':
      return { label: '자동 검증 대기 중', color: 'text-blue-400', bgColor: 'bg-blue-500/10', borderColor: 'border-blue-500/30', icon: '' }
    case 'verified':
      return { label: '검증 완료 (관리자 승인 대기)', color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/30', icon: '' }
    case 'manual_review':
      return { label: '수동 검토 필요', color: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/30', icon: '' }
    case 'approved':
      return { label: '승인됨', color: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/30', icon: '' }
    case 'rejected':
      return { label: '거부됨', color: 'text-red-400', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/30', icon: '' }
  }
}
