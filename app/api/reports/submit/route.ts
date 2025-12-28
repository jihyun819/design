import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { ReportSubmitRequest } from '@/types/form'
import {
  GenerateReportRequest,
  GenerateReportResponse,
  BACKEND_API_URL,
  BACKEND_API_TIMEOUT,
} from '@/types/api'

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()

    // Supabase client 생성
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    // 인증 확인 (Supabase Auth 먼저, 없으면 NextAuth 체크)
    let userId: string | null = null

    // 1. Supabase Auth 체크 (Google, Kakao)
    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser()

    if (supabaseUser) {
      userId = supabaseUser.id
    } else {
      // 2. NextAuth 세션 체크 (Naver)
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    }

    if (!userId) {
      return NextResponse.json(
        { success: false, message: '로그인이 필요합니다.' },
        { status: 401 }
      )
    }

    // Service role client로 DB 조회 (RLS 우회)
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return [] },
          setAll() {},
        },
      }
    )

    // 요청 데이터 파싱
    const body: ReportSubmitRequest = await request.json()
    const { orderId, userInfo, customAnswers } = body

    if (!orderId || !userInfo) {
      return NextResponse.json(
        { success: false, message: '필수 정보가 누락되었습니다.' },
        { status: 400 }
      )
    }

    // 결제 정보 조회 - Admin client 사용 (RLS 우회)
    const { data: payment, error: paymentError } = await supabaseAdmin
      .from('payments')
      .select('id, user_id, status')
      .eq('order_id', orderId)
      .single()

    if (paymentError || !payment) {
      return NextResponse.json(
        { success: false, message: '결제 정보를 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 본인 결제 확인
    if (payment.user_id !== userId) {
      return NextResponse.json(
        { success: false, message: '본인의 결제가 아닙니다.' },
        { status: 403 }
      )
    }

    // 결제 완료 확인
    if (payment.status !== 'completed') {
      return NextResponse.json(
        { success: false, message: '결제가 완료되지 않았습니다.' },
        { status: 400 }
      )
    }

    // 중복 제출 확인
    const { data: existingInfo, error: duplicateCheckError } = await supabaseAdmin
      .from('customer_info')
      .select('id')
      .eq('payment_id', payment.id)
      .maybeSingle()

    if (existingInfo) {
      return NextResponse.json(
        { success: false, message: '이미 정보를 제출하셨습니다.' },
        { status: 400 }
      )
    }

    // customer_info 저장
    const { data: customerInfo, error: customerInfoError } = await supabaseAdmin
      .from('customer_info')
      .insert({
        user_id: userId,
        payment_id: payment.id,
        name: userInfo.name,
        phone: userInfo.phone,
        birth_date: userInfo.birthDate,
        birth_time: userInfo.birthTime,
        is_lunar: userInfo.isLunar,
        gender: userInfo.gender,
      })
      .select()
      .single()

    if (customerInfoError || !customerInfo) {
      console.error('Customer info insert error:', customerInfoError)
      return NextResponse.json(
        { success: false, message: '정보 저장에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 선택 질문 답변 저장 (있는 경우에만)
    if (customAnswers && customAnswers.length > 0) {
      const answersToInsert = customAnswers
        .filter(answer => answer.answer !== '' && answer.answer !== null)
        .map(answer => ({
          customer_info_id: customerInfo.id,
          question_id: answer.questionId,
          answer: String(answer.answer),
        }))

      if (answersToInsert.length > 0) {
        const { error: answersError } = await supabaseAdmin
          .from('customer_answers')
          .insert(answersToInsert)

        if (answersError) {
          console.error('Customer answers insert error:', answersError)
          // 답변 저장 실패는 치명적이지 않으므로 계속 진행
        }
      }
    }

    // 결제에서 category_id와 상품 타입 가져오기
    const { data: paymentWithCategory } = await supabaseAdmin
      .from('payments')
      .select('category_id, product_categories(section_type)')
      .eq('id', payment.id)
      .single()

    // section_type을 product_type으로 사용 (yearly, wealth, career 등)
    const productType = (paymentWithCategory?.product_categories as { section_type?: string } | null)?.section_type || 'yearly'

    // 재열람 기간 설정 (30일 후)
    const viewExpiryDate = new Date()
    viewExpiryDate.setDate(viewExpiryDate.getDate() + 30)

    // reports 테이블에 pending 상태로 저장
    const { data: report, error: reportError } = await supabaseAdmin
      .from('reports')
      .insert({
        user_id: userId,
        payment_id: payment.id,
        customer_info_id: customerInfo.id,
        category_id: paymentWithCategory?.category_id || null,
        status: 'pending',
        view_expiry_date: viewExpiryDate.toISOString(),
      })
      .select()
      .single()

    if (reportError || !report) {
      console.error('Report insert error:', reportError)
      return NextResponse.json(
        { success: false, message: '보고서 생성 요청에 실패했습니다.' },
        { status: 500 }
      )
    }

    // =================================================================
    // Clean Architecture Option B: Backend 동기 API 호출
    // =================================================================
    let backendResult: GenerateReportResponse | null = null

    try {
      // Backend 동기 API 호출 (최대 5분 타임아웃)
      const backendRequest: GenerateReportRequest = {
        order_id: orderId,
        user_info: {
          name: userInfo.name,
          phone: userInfo.phone,
          birth_date: userInfo.birthDate,
          birth_time: userInfo.birthTime,
          is_lunar: userInfo.isLunar,
          gender: userInfo.gender,
        },
        product_type: productType,
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), BACKEND_API_TIMEOUT)

      const backendResponse = await fetch(`${BACKEND_API_URL}/api/v1/reports/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendRequest),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (backendResponse.ok) {
        backendResult = await backendResponse.json()

        if (backendResult?.success && backendResult.sections) {
          // 보고서 상태를 completed로 업데이트
          await supabaseAdmin
            .from('reports')
            .update({
              status: 'completed',
              completed_at: new Date().toISOString(),
            })
            .eq('id', report.id)

          // 섹션 데이터 저장
          const sectionsToInsert = backendResult.sections.map((section, index) => ({
            report_id: report.id,
            section_title: section.title || section.section_type,
            content: JSON.stringify(section.content || section),
            display_order: section.order_index ?? index,
          }))

          if (sectionsToInsert.length > 0) {
            await supabaseAdmin.from('report_sections').insert(sectionsToInsert)
          }

          // 사주 데이터 저장 (saju_data 컬럼이 있는 경우)
          if (backendResult.saju_data || backendResult.l1_result?.saju) {
            const sajuData = backendResult.saju_data || backendResult.l1_result?.saju
            await supabaseAdmin
              .from('reports')
              .update({ saju_data: sajuData })
              .eq('id', report.id)
          }

          console.log(`Report generated synchronously: ${report.id}`)
        }
      } else {
        // Backend 호출 실패 - pending 상태 유지 (Cron에서 처리)
        const errorData = await backendResponse.json().catch(() => ({}))
        console.error('Backend API error:', backendResponse.status, errorData)
      }
    } catch (backendError) {
      // Backend 타임아웃 또는 네트워크 오류 - pending 상태 유지
      if (backendError instanceof Error && backendError.name === 'AbortError') {
        console.warn('Backend API timeout - will be processed by cron')
      } else {
        console.error('Backend API call failed:', backendError)
      }
      // Cron이 pending 상태의 보고서를 처리할 것임
    }

    return NextResponse.json({
      success: true,
      message: backendResult?.success
        ? '보고서가 생성되었습니다.'
        : '정보가 성공적으로 제출되었습니다. 잠시 후 보고서가 생성됩니다.',
      reportId: report.id,
      generated: backendResult?.success ?? false,
    })
  } catch (error) {
    console.error('Submit API error:', error)
    return NextResponse.json(
      { success: false, message: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
