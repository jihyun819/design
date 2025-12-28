/**
 * Public Review Keyword Rules API
 *
 * GET: 활성화된 키워드 룰 조회 (크롤링 서비스용)
 *
 * 이 API는 백엔드 크롤링 서비스에서 호출합니다.
 * 인증 없이 활성화된 룰만 반환합니다.
 */

import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'

/**
 * GET /api/review-keyword-rules
 * 활성화된 키워드 룰 목록 조회 (인증 불필요)
 *
 * 반환 형식: 백엔드 crawl API와 호환되는 형태
 */
export async function GET() {
  try {
    const supabase = await createServiceRoleClient()

    const { data: rules, error } = await supabase
      .from('review_keyword_rules')
      .select('rule_id, target, keywords, condition, description, score_weight')
      .eq('is_active', true)
      .order('display_order', { ascending: true })

    if (error) {
      console.error('Review keyword rules query error:', error)
      return NextResponse.json(
        { error: 'Failed to fetch keyword rules' },
        { status: 500 }
      )
    }

    // 백엔드 crawl API 형식으로 변환
    const formattedRules = (rules || []).map((rule) => ({
      id: rule.rule_id,
      target: rule.target,
      keywords: rule.keywords,
      condition: rule.condition,
      description: rule.description || '',
    }))

    return NextResponse.json({
      rules: formattedRules,
      count: formattedRules.length,
    })
  } catch (error) {
    console.error('Unexpected error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
