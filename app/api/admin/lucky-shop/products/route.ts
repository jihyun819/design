import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'

/**
 * GET /api/admin/lucky-shop/products
 * 럭키샵 상품 목록 조회
 */
export async function GET() {
  try {
    const supabase = await createServiceRoleClient()

    const { data, error } = await supabase
      .from('content_shop_products')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({
      success: true,
      products: data,
    })
  } catch (error) {
    console.error('GET /api/admin/lucky-shop/products error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

/**
 * POST /api/admin/lucky-shop/products
 * 럭키샵 상품 생성
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createServiceRoleClient()
    const body = await request.json()

    const productData = {
      product_id: body.product_id,
      product_name: body.product_name,
      price: body.price,
      image_url: body.image_url || null,
      affiliate_url: body.affiliate_url || null,
      description: body.description || null,
      ohaeng: body.ohaeng,
      age_group: body.age_group,
      category: body.category || null,
      season: body.season,
      is_hot_deal: body.is_hot_deal || false,
      trend_score: body.trend_score || 0,
      display_order: body.display_order || 0,
      source: 'manual',
      is_active: true,
    }

    const { data, error } = await supabase
      .from('content_shop_products')
      .insert(productData)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      product: data,
    })
  } catch (error) {
    console.error('POST /api/admin/lucky-shop/products error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    )
  }
}
