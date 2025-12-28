/**
 * Review Keyword Rules Individual API Routes
 *
 * GET: 개별 키워드 룰 조회
 * PUT: 키워드 룰 수정
 * DELETE: 키워드 룰 삭제
 *
 * SOLID 원칙:
 * - S: 개별 룰 CRUD 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

interface RouteParams {
  params: Promise<{ ruleId: string }>
}

/**
 * GET /api/admin/review-keyword-rules/[ruleId]
 * 개별 키워드 룰 조회
 */
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { ruleId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { data: rule, error } = await supabase
    .from('review_keyword_rules')
    .select('*')
    .eq('id', ruleId)
    .single()

  if (error || !rule) {
    return NextResponse.json(
      { error: 'Keyword rule not found' },
      { status: 404 }
    )
  }

  return NextResponse.json({ rule })
})

/**
 * PUT /api/admin/review-keyword-rules/[ruleId]
 * 키워드 룰 수정
 *
 * Updatable fields:
 * - rule_name, target, keywords, condition, description
 * - min_count, score_weight (DEPRECATED), is_active, display_order
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { ruleId } = await routeParams.params
  const body = await request.json()
  const {
    rule_name,
    target,
    keywords,
    condition,
    description,
    min_count,
    score_weight,
    is_active,
    display_order,
  } = body

  // 업데이트할 필드 구성
  const updateData: Record<string, unknown> = {}

  if (rule_name !== undefined) {
    if (typeof rule_name !== 'string' || rule_name.trim() === '') {
      return NextResponse.json({ error: 'rule_name cannot be empty' }, { status: 400 })
    }
    updateData.rule_name = rule_name.trim()
  }

  if (target !== undefined) {
    if (!['title', 'content', 'both'].includes(target)) {
      return NextResponse.json(
        { error: 'target must be one of: title, content, both' },
        { status: 400 }
      )
    }
    updateData.target = target
  }

  if (keywords !== undefined) {
    if (!Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json(
        { error: 'keywords must be a non-empty array' },
        { status: 400 }
      )
    }
    updateData.keywords = keywords.map((k: string) => k.trim())
  }

  if (condition !== undefined) {
    if (!['any_required', 'all_required', 'any_optional', 'none'].includes(condition)) {
      return NextResponse.json(
        { error: 'condition must be one of: any_required, all_required, any_optional, none' },
        { status: 400 }
      )
    }
    updateData.condition = condition
  }

  if (description !== undefined) {
    updateData.description = description?.trim() || null
  }

  if (min_count !== undefined) {
    if (typeof min_count !== 'number' || min_count < 1) {
      return NextResponse.json(
        { error: 'min_count must be a number >= 1' },
        { status: 400 }
      )
    }
    updateData.min_count = min_count
  }

  if (score_weight !== undefined) {
    if (typeof score_weight !== 'number' || score_weight < 0) {
      return NextResponse.json(
        { error: 'score_weight must be a non-negative number' },
        { status: 400 }
      )
    }
    updateData.score_weight = score_weight
  }

  if (is_active !== undefined) {
    updateData.is_active = Boolean(is_active)
  }

  if (display_order !== undefined) {
    if (typeof display_order !== 'number' || display_order < 0) {
      return NextResponse.json(
        { error: 'display_order must be a non-negative number' },
        { status: 400 }
      )
    }
    updateData.display_order = display_order
  }

  if (Object.keys(updateData).length === 0) {
    return NextResponse.json(
      { error: 'No valid fields to update' },
      { status: 400 }
    )
  }

  const supabase = await createServiceRoleClient()

  const { data: rule, error } = await supabase
    .from('review_keyword_rules')
    .update(updateData)
    .eq('id', ruleId)
    .select()
    .single()

  if (error) {
    console.error('Review keyword rule update error:', error)
    return NextResponse.json(
      { error: 'Failed to update keyword rule' },
      { status: 500 }
    )
  }

  if (!rule) {
    return NextResponse.json(
      { error: 'Keyword rule not found' },
      { status: 404 }
    )
  }

  return NextResponse.json({
    success: true,
    rule,
  })
})

/**
 * DELETE /api/admin/review-keyword-rules/[ruleId]
 * 키워드 룰 삭제
 */
export const DELETE = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { ruleId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  const { error } = await supabase
    .from('review_keyword_rules')
    .delete()
    .eq('id', ruleId)

  if (error) {
    console.error('Review keyword rule delete error:', error)
    return NextResponse.json(
      { error: 'Failed to delete keyword rule' },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    message: 'Keyword rule deleted successfully',
  })
})
