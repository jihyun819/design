import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createServerClient } from '@supabase/ssr'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

/**
 * 상품 클릭 추적 API
 *
 * 쿠팡 파트너스 상품 클릭을 기록합니다.
 * 로그인/비로그인 모두 추적 가능합니다.
 */

interface ClickLogRequest {
  product_id: string
  product_name?: string
  product_price?: number
  ohaeng_match?: string
  source: 'report' | 'lucky_shop' | 'blog' | 'other'
  source_id?: string
  affiliate_url?: string
  session_id?: string
}

// 디바이스 타입 판별 (간단한 정규식 기반)
function getDeviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' | 'unknown' {
  if (!userAgent) return 'unknown'

  const ua = userAgent.toLowerCase()

  // 태블릿 체크 (iPad, Android tablet 등)
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(ua)) {
    return 'tablet'
  }

  // 모바일 체크 (iPhone, Android phone 등)
  if (/mobile|iphone|ipod|android.*mobile|blackberry|windows phone|opera mini|iemobile/i.test(ua)) {
    return 'mobile'
  }

  // 그 외 데스크톱으로 간주
  return 'desktop'
}

export async function POST(request: NextRequest) {
  try {
    const body: ClickLogRequest = await request.json()

    // 필수 필드 검증
    if (!body.product_id || !body.source) {
      return NextResponse.json(
        { error: 'product_id and source are required' },
        { status: 400 }
      )
    }

    // 유효한 source 값 검증
    const validSources = ['report', 'lucky_shop', 'blog', 'other']
    if (!validSources.includes(body.source)) {
      return NextResponse.json(
        { error: 'Invalid source value' },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()

    // 사용자 ID 조회 (로그인한 경우)
    let userId: string | null = null

    // Supabase Auth 체크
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

    const {
      data: { user: supabaseUser },
    } = await supabase.auth.getUser()

    if (supabaseUser) {
      userId = supabaseUser.id
    } else {
      // NextAuth 세션 체크 (Naver)
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    }

    // User-Agent 및 IP 정보
    const userAgent = request.headers.get('user-agent') || ''
    const forwardedFor = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    const ipAddress = forwardedFor?.split(',')[0] || realIp || null

    // 디바이스 타입 판별
    const deviceType = getDeviceType(userAgent)

    // Service role client로 저장 (RLS 우회)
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

    // 클릭 로그 저장
    const { error } = await supabaseAdmin
      .from('product_click_logs')
      .insert({
        user_id: userId,
        session_id: body.session_id || null,
        product_id: body.product_id,
        product_name: body.product_name || null,
        product_price: body.product_price || null,
        ohaeng_match: body.ohaeng_match || null,
        source: body.source,
        source_id: body.source_id || null,
        affiliate_url: body.affiliate_url || null,
        user_agent: userAgent || null,
        ip_address: ipAddress,
        device_type: deviceType,
      })

    if (error) {
      console.error('Failed to save click log:', error)
      // 클릭 로그 실패해도 사용자 경험에 영향 없도록 성공 반환
      return NextResponse.json({ success: true, logged: false })
    }

    return NextResponse.json({ success: true, logged: true })
  } catch (error) {
    console.error('Product click tracking error:', error)
    // 에러가 발생해도 사용자 경험에 영향 없도록 성공 반환
    return NextResponse.json({ success: true, logged: false })
  }
}
