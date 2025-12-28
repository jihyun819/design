/**
 * Review Keyword Rules Utilities
 *
 * 키워드 룰 관련 유틸리티 함수 및 렌더 헬퍼
 */

import { Badge } from '@/components/ui-base/badge'

// =============================================================================
// Render Helpers
// =============================================================================

const CONDITION_VARIANTS: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
  any_required: 'default',
  all_required: 'default',
  any_optional: 'secondary',
  none: 'destructive',
}

const CONDITION_LABELS: Record<string, string> = {
  any_required: '필수',
  all_required: '필수(모두)',
  any_optional: '선택',
  none: '금지',
}

const TARGET_LABELS: Record<string, string> = {
  both: '제목+본문',
  title: '제목',
  content: '본문',
}

/**
 * 조건 타입에 따른 Badge 컴포넌트 반환
 */
export function getConditionBadge(condition: string) {
  return (
    <Badge variant={CONDITION_VARIANTS[condition] || 'outline'}>
      {CONDITION_LABELS[condition] || condition}
    </Badge>
  )
}

/**
 * 타겟 타입에 따른 레이블 반환
 */
export function getTargetLabel(target: string): string {
  return TARGET_LABELS[target] || target
}
