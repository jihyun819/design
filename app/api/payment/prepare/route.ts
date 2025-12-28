import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { PaymentRequest, PaymentPrepareResponse } from '@/types/payment'
import { createGetAvailableDiscountUseCase, createReferralRepository } from '@/infrastructure/referral'

// ============================================================================
// Types
// ============================================================================

interface AuthenticatedUser {
  id: string
  email: string | null
  name: string | null
}

interface AuthenticationResult {
  user: AuthenticatedUser | null
  supabase: ReturnType<typeof createServerClient>
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * 사용자 인증 확인
 * Supabase Auth (Google, Kakao) → NextAuth (Naver) 순서로 체크
 */
async function authenticateUser(
  cookieStore: Awaited<ReturnType<typeof cookies>>
): Promise<AuthenticationResult> {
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

  // 1. Supabase Auth 체크 (Google, Kakao)
  const {
    data: { user: supabaseUser },
  } = await supabase.auth.getUser()

  if (supabaseUser) {
    return {
      user: {
        id: supabaseUser.id,
        email: supabaseUser.email || null,
        name:
          supabaseUser.user_metadata?.full_name ||
          supabaseUser.user_metadata?.name ||
          null,
      },
      supabase,
    }
  }

  // 2. NextAuth 세션 체크 (Naver)
  const session = await getServerSession(authOptions)
  if (session?.user?.id) {
    return {
      user: {
        id: session.user.id,
        email: session.user.email || null,
        name: session.user.name || null,
      },
      supabase,
    }
  }

  return { user: null, supabase }
}

/**
 * Service Role Client 생성 (RLS 우회용)
 */
function createAdminClient(): ReturnType<typeof createServerClient> {
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return []
        },
        setAll() {},
      },
    }
  )
}

/**
 * 사용자 프로필 확인 및 생성
 */
async function ensureUserProfile(
  supabaseAdmin: ReturnType<typeof createServerClient>,
  user: AuthenticatedUser
): Promise<void> {
  const { error: profileError } = await supabaseAdmin.from('profiles').upsert(
    {
      id: user.id,
      email: user.email,
      name: user.name,
      updated_at: new Date().toISOString(),
    },
    {
      onConflict: 'id',
      ignoreDuplicates: false,
    }
  )

  if (profileError) {
    console.error('[PaymentPrepare] Profile upsert error:', profileError)
  }
}

/**
 * 주문 ID 생성
 */
function generateOrderId(): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 9)
  return `ORD-${timestamp}-${random}`
}

// ============================================================================
// API Route Handler
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()

    // 1. 사용자 인증
    const { user, supabase } = await authenticateUser(cookieStore)

    if (!user) {
      return NextResponse.json(
        { success: false, error: '로그인이 필요합니다.' },
        { status: 401 }
      )
    }

    // 2. 프로필 확인/생성
    const supabaseAdmin = createAdminClient()
    await ensureUserProfile(supabaseAdmin, user)

    // 3. 요청 본문 파싱 및 검증
    const body: PaymentRequest = await request.json()
    const { productId, amount, orderName, discountTokenId } = body

    if (!productId || !amount || !orderName) {
      return NextResponse.json(
        { success: false, error: '필수 정보가 누락되었습니다.' },
        { status: 400 }
      )
    }

    // 4. 상품(카테고리) 정보 확인
    const { data: category, error: categoryError } = await supabase
      .from('product_categories')
      .select('*')
      .eq('id', productId)
      .single()

    if (categoryError || !category) {
      return NextResponse.json(
        { success: false, error: '상품을 찾을 수 없습니다.' },
        { status: 404 }
      )
    }

    // 5. 할인 토큰 검증 및 할인 금액 계산
    const basePrice = category.discount_price ?? category.price
    let discountAmount = 0
    let validDiscountTokenId: string | null = null

    if (discountTokenId) {
      try {
        const repository = await createReferralRepository()
        const tokenResult = await repository.findDiscountTokenById(discountTokenId)

        if (tokenResult.isOk() && tokenResult.getValue()) {
          const token = tokenResult.getValue()!
          const canApplyResult = token.canApplyTo(basePrice)

          if (canApplyResult.isOk()) {
            discountAmount = token.calculateDiscount(basePrice)
            validDiscountTokenId = token.id
            console.log(`[PaymentPrepare] Discount applied: ${discountAmount}원 (token: ${discountTokenId})`)
          } else {
            console.warn(`[PaymentPrepare] Discount token invalid: ${canApplyResult.getError().message}`)
          }
        }
      } catch (e) {
        console.warn('[PaymentPrepare] Discount token check failed:', e)
      }
    }

    const finalAmount = basePrice - discountAmount

    // 6. 금액 검증 (할인 적용 후 금액과 일치해야 함)
    if (finalAmount !== amount) {
      console.warn(
        `[PaymentPrepare] Amount mismatch: expected=${finalAmount}, received=${amount}, base=${basePrice}, discount=${discountAmount}`
      )
      return NextResponse.json(
        { success: false, error: '결제 금액이 일치하지 않습니다.' },
        { status: 400 }
      )
    }

    // 7. 주문 ID 생성 및 결제 레코드 생성
    const orderId = generateOrderId()

    const { error: insertError } = await supabaseAdmin.from('payments').insert({
      order_id: orderId,
      user_id: user.id,
      category_id: productId,
      amount: finalAmount,
      original_amount: basePrice,
      referral_discount: discountAmount,
      discount_token_id: validDiscountTokenId,
      status: 'pending',
    })

    if (insertError) {
      console.error('[PaymentPrepare] Failed to create payment record:', insertError)
      return NextResponse.json(
        { success: false, error: '결제 정보 저장에 실패했습니다.' },
        { status: 500 }
      )
    }

    // 8. 응답 반환
    const response: PaymentPrepareResponse = {
      success: true,
      orderId,
      amount: finalAmount,
      orderName,
      customerKey: user.id,
      originalAmount: discountAmount > 0 ? basePrice : undefined,
      discountAmount: discountAmount > 0 ? discountAmount : undefined,
      discountTokenId: validDiscountTokenId ?? undefined,
    }

    console.log(`[PaymentPrepare] Payment prepared: orderId=${orderId}, userId=${user.id}, discount=${discountAmount}`)

    return NextResponse.json(response)
  } catch (error) {
    console.error('[PaymentPrepare] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: '결제 준비 중 오류가 발생했습니다.' },
      { status: 500 }
    )
  }
}
