/**
 * 오행별 상품 조회 API (프록시)
 *
 * GET /api/lucky-shop/products/[ohaeng]
 */

import { NextRequest, NextResponse } from 'next/server'

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ ohaeng: string }> }
) {
  try {
    const { ohaeng } = await params
    const { searchParams } = new URL(request.url)

    const queryString = searchParams.toString()
    const url = `${FASTAPI_URL}/api/v1/lucky-shop/products/${encodeURIComponent(ohaeng)}${queryString ? `?${queryString}` : ''}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Lucky shop ohaeng products fetch error:', error)
      return NextResponse.json(
        { error: '상품 조회 실패' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Lucky shop ohaeng products error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
