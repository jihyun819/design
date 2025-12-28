import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'

interface RouteContext {
  params: Promise<{ id: string }>
}

/**
 * PUT /api/admin/lucky-shop/products/[id]
 * 럭키샵 상품 수정
 */
export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params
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
    }

    const { data, error } = await supabase
      .from('content_shop_products')
      .update(productData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      product: data,
    })
  } catch (error) {
    console.error('PUT /api/admin/lucky-shop/products/[id] error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

/**
 * PATCH /api/admin/lucky-shop/products/[id]
 * 럭키샵 상품 부분 수정 (토글 등)
 */
export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params
    const supabase = await createServiceRoleClient()
    const body = await request.json()

    // 허용된 필드만 업데이트
    const allowedFields = ['is_active', 'is_hot_deal', 'display_order', 'trend_score']
    const updateData: Record<string, unknown> = {}

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        updateData[field] = body[field]
      }
    }

    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { success: false, error: 'No valid fields to update' },
        { status: 400 }
      )
    }

    const { data, error } = await supabase
      .from('content_shop_products')
      .update(updateData)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({
      success: true,
      product: data,
    })
  } catch (error) {
    console.error('PATCH /api/admin/lucky-shop/products/[id] error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to update product' },
      { status: 500 }
    )
  }
}

/**
 * DELETE /api/admin/lucky-shop/products/[id]
 * 럭키샵 상품 삭제
 */
export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params
    const supabase = await createServiceRoleClient()

    const { error } = await supabase
      .from('content_shop_products')
      .delete()
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully',
    })
  } catch (error) {
    console.error('DELETE /api/admin/lucky-shop/products/[id] error:', error)
    return NextResponse.json(
      { success: false, error: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
