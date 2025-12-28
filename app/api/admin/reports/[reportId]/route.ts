/**
 * Reports [reportId] API Routes
 *
 * GET: 보고서 상세 조회 (섹션 포함)
 * PUT: 보고서 섹션 수정
 *
 * SOLID 원칙 적용:
 * - S: 개별 보고서 조회/수정 담당
 * - D: Supabase 클라이언트 추상화 활용
 */

import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'

interface RouteParams {
  params: Promise<{ reportId: string }>
}

/**
 * GET /api/admin/reports/[reportId]
 * 보고서 상세 조회 (섹션 포함)
 */
export const GET = withAdminAuth<RouteParams>(async (_request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { reportId } = await routeParams.params
  const supabase = await createServiceRoleClient()

  // 보고서 상세 조회 (섹션, 결제, 사용자 정보 포함)
  const { data: report, error } = await supabase
    .from('reports')
    .select(
      `
      id,
      user_id,
      payment_id,
      status,
      view_expiry_date,
      error_message,
      created_at,
      completed_at,
      report_sections (
        id,
        title,
        content,
        order_index,
        category_id
      ),
      payments (
        order_id,
        amount,
        product_categories (
          id,
          name
        )
      ),
      profiles (
        email,
        name
      )
    `
    )
    .eq('id', reportId)
    .single()

  if (error) {
    console.error('Report query error:', error)
    if (error.code === 'PGRST116') {
      return NextResponse.json({ error: 'Report not found' }, { status: 404 })
    }
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 })
  }

  // 데이터 변환
  const payment = Array.isArray(report.payments) ? report.payments[0] : report.payments
  const category = payment?.product_categories
  const categoryData = Array.isArray(category) ? category[0] : category
  const profile = Array.isArray(report.profiles) ? report.profiles[0] : report.profiles

  const sections = (report.report_sections || []).sort(
    (a: { order_index?: number }, b: { order_index?: number }) =>
      (a.order_index || 0) - (b.order_index || 0)
  )

  return NextResponse.json({
    success: true,
    report: {
      id: report.id,
      user_id: report.user_id,
      user_name: profile?.name || '이름 없음',
      user_email: profile?.email || '',
      payment_id: report.payment_id,
      order_id: payment?.order_id || '',
      amount: payment?.amount || 0,
      product_name: categoryData?.name || '사주 풀이',
      status: report.status,
      view_expiry_date: report.view_expiry_date,
      error_message: report.error_message,
      created_at: report.created_at,
      completed_at: report.completed_at,
      sections: sections.map((section: {
        id: string
        title: string
        content: string
        order_index?: number
        category_id?: string
      }) => ({
        id: section.id,
        title: section.title,
        content: section.content,
        order: section.order_index || 0,
        category_id: section.category_id,
      })),
    },
  })
})

/**
 * PUT /api/admin/reports/[reportId]
 * 보고서 섹션 수정
 */
export const PUT = withAdminAuth<RouteParams>(async (request, _context, routeParams) => {
  if (!routeParams) {
    return NextResponse.json({ error: 'Invalid route params' }, { status: 400 })
  }

  const { reportId } = await routeParams.params
  const body = await request.json()

  // 요청 형식: { sections: [{ id, title?, content }] }
  const { sections } = body as {
    sections: Array<{
      id: string
      title?: string
      content: string
    }>
  }

  if (!sections || !Array.isArray(sections) || sections.length === 0) {
    return NextResponse.json(
      { error: 'sections array is required' },
      { status: 400 }
    )
  }

  const supabase = await createServiceRoleClient()

  // 보고서 존재 확인
  const { data: report, error: reportError } = await supabase
    .from('reports')
    .select('id')
    .eq('id', reportId)
    .single()

  if (reportError || !report) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 })
  }

  // 각 섹션 업데이트
  const updateResults = await Promise.all(
    sections.map(async (section) => {
      const updateData: { content: string; title?: string } = {
        content: section.content,
      }
      if (section.title) {
        updateData.title = section.title
      }

      const { error } = await supabase
        .from('report_sections')
        .update(updateData)
        .eq('id', section.id)
        .eq('report_id', reportId)

      return { sectionId: section.id, error }
    })
  )

  // 에러 체크
  const errors = updateResults.filter((r) => r.error)
  if (errors.length > 0) {
    console.error('Section update errors:', errors)
    return NextResponse.json(
      { error: 'Failed to update some sections', details: errors },
      { status: 500 }
    )
  }

  return NextResponse.json({
    success: true,
    message: `${sections.length}개 섹션이 업데이트되었습니다.`,
  })
})
