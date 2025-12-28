/**
 * 핫딜 상품 조회 API (프록시)
 *
 * GET /api/lucky-shop/hot-deals
 */

import { NextRequest, NextResponse } from 'next/server'

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get('limit') || '10'

    const url = `${FASTAPI_URL}/api/v1/lucky-shop/hot-deals?limit=${limit}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Lucky shop hot-deals fetch error:', error)
      return NextResponse.json(
        { error: '핫딜 조회 실패' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Lucky shop hot-deals error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
