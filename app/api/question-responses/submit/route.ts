import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

/**
 * POST /api/question-responses/submit
 * 동적 질문 응답 제출 + 포인트 지급
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServerSupabaseClient()

    // 인증 확인
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json(
        { success: false, error: '로그인이 필요합니다.' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      report_id,
      question_id,
      question_category,
      response_value,
      response_text,
      hypothesis_type,
      generated_question_text,
    } = body

    // 필수 필드 검증
    if (!report_id || !question_id || !question_category || response_value === undefined) {
      return NextResponse.json(
        { success: false, error: '필수 필드가 누락되었습니다.' },
        { status: 400 }
      )
    }

    // 1. 응답 저장 (UPSERT)
    // Note: question_category는 report_interactive_questions 테이블에서 조회
    // hypothesis_type은 ai_analysis JSONB에 저장
    const { data: responseData, error: responseError } = await supabase
      .from('user_question_responses')
      .upsert(
        {
          user_id: user.id,
          report_id,
          question_id,
          response_value,
          response_text: response_text || null,
          generated_question_text: generated_question_text || null,
          ai_analysis: hypothesis_type ? { hypothesis_type } : null,
        },
        {
          onConflict: 'user_id,question_id',
          ignoreDuplicates: false,
        }
      )
      .select('id')
      .single()

    if (responseError) {
      console.error('Response save error:', responseError)
      return NextResponse.json(
        { success: false, error: '응답 저장에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 2. 포인트 설정 조회
    const { data: pointSettings } = await supabase
      .from('question_point_settings')
      .select('points_amount')
      .eq('setting_type', 'per_question')
      .eq('is_active', true)
      .single()

    const pointsToGrant = pointSettings?.points_amount ?? 50

    // 3. 포인트 지급 (중복 방지)
    const { data: existingTransaction } = await supabase
      .from('point_transactions')
      .select('id')
      .eq('user_id', user.id)
      .eq('transaction_type', 'question_response')
      .eq('reference_id', responseData.id)
      .single()

    let pointsGranted = 0

    if (!existingTransaction) {
      // 포인트 트랜잭션 생성
      const { error: pointError } = await supabase
        .from('point_transactions')
        .insert({
          user_id: user.id,
          transaction_type: 'question_response',
          points: pointsToGrant,
          reference_id: responseData.id,
          description: `동적 질문 응답 포인트`,
        })

      if (!pointError) {
        pointsGranted = pointsToGrant

        // 사용자 포인트 업데이트
        await supabase.rpc('increment_user_points', {
          p_user_id: user.id,
          p_points: pointsToGrant,
        })
      }
    }

    // 4. 응답에 포인트 기록
    await supabase
      .from('user_question_responses')
      .update({ points_granted: pointsGranted })
      .eq('id', responseData.id)

    return NextResponse.json({
      success: true,
      response_id: responseData.id,
      points_granted: pointsGranted,
    })
  } catch (error) {
    console.error('Question response error:', error)
    return NextResponse.json(
      { success: false, error: '서버 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
