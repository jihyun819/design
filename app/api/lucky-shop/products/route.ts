/**
 * 럭키상점 상품 목록 조회 API (프록시)
 *
 * GET /api/lucky-shop/products
 *
 * FastAPI 백엔드로 요청 프록시
 */

import { NextRequest, NextResponse } from 'next/server'

const FASTAPI_URL = process.env.FASTAPI_URL || 'http://localhost:8000'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)

    // 쿼리 파라미터 전달
    const queryString = searchParams.toString()
    const url = `${FASTAPI_URL}/api/v1/lucky-shop/products${queryString ? `?${queryString}` : ''}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    })

    if (!response.ok) {
      const error = await response.text()
      console.error('Lucky shop products fetch error:', error)
      return NextResponse.json(
        { error: '상품 목록 조회 실패' },
        { status: response.status }
      )
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Lucky shop products error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
