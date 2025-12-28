/**
 * 기프티콘 교환 보안 체크 API
 *
 * POST /api/security/check-exchange
 */

import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { performExchangeSecurityCheck } from '@/lib/services/securityService'

const requestSchema = z.object({
  userId: z.string().uuid(),
  phoneNumber: z.string().regex(/^01[0-9]{8,9}$/),
  amount: z.number().int().positive(),
  goodsCode: z.string().min(1),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validationResult = requestSchema.safeParse(body)

    if (!validationResult.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid request' },
        { status: 400 }
      )
    }

    const { userId, phoneNumber, amount } = validationResult.data

    const result = await performExchangeSecurityCheck(userId, phoneNumber, amount)

    // SecurityCheckResult를 SecurityCheckResponse 형식으로 변환
    return NextResponse.json({
      success: true,
      data: {
        allowed: !result.blocked,
        reason: result.blocked ? result.description : undefined,
        suspicious: result.suspicious,
        severity: result.severity,
      },
    })
  } catch (error) {
    console.error('[Security Check] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}