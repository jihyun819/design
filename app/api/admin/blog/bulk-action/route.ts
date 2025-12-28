import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { withAdminAuth } from '@/lib/middleware/withAdminAuth'
import { BlogBulkActionRequest, BlogBulkActionResponse } from '@/types/blog'

/**
 * POST /api/admin/blog/bulk-action
 * 블로그 일괄 작업 처리
 *
 * Request Body:
 * - action: 'publish' | 'unpublish' | 'delete'
 * - post_ids: string[]
 */
export const POST = withAdminAuth(async (request: NextRequest) => {
  const supabase = await createServiceRoleClient()
  const body: BlogBulkActionRequest = await request.json()

  // 유효성 검증
  if (!body.action || !['publish', 'unpublish', 'delete'].includes(body.action)) {
    return NextResponse.json(
      { error: 'Invalid action. Must be one of: publish, unpublish, delete' },
      { status: 400 }
    )
  }

  if (!body.post_ids || !Array.isArray(body.post_ids) || body.post_ids.length === 0) {
    return NextResponse.json(
      { error: 'post_ids must be a non-empty array' },
      { status: 400 }
    )
  }

  // 최대 100개 제한
  if (body.post_ids.length > 100) {
    return NextResponse.json(
      { error: 'Maximum 100 posts per bulk action' },
      { status: 400 }
    )
  }

  let affected = 0
  const failedIds: string[] = []

  switch (body.action) {
    case 'publish': {
      const { data, error } = await supabase
        .from('blog_posts')
        .update({
          is_published: true,
          published_at: new Date().toISOString(),
        })
        .in('id', body.post_ids)
        .select('id')

      if (error) {
        console.error('Bulk publish error:', error)
        return NextResponse.json({ error: 'Failed to publish posts' }, { status: 500 })
      }

      affected = data?.length || 0
      // 실패한 ID 찾기
      if (affected < body.post_ids.length) {
        const successIds = new Set(data?.map(p => p.id) || [])
        body.post_ids.forEach(id => {
          if (!successIds.has(id)) failedIds.push(id)
        })
      }
      break
    }

    case 'unpublish': {
      const { data, error } = await supabase
        .from('blog_posts')
        .update({
          is_published: false,
          published_at: null,
        })
        .in('id', body.post_ids)
        .select('id')

      if (error) {
        console.error('Bulk unpublish error:', error)
        return NextResponse.json({ error: 'Failed to unpublish posts' }, { status: 500 })
      }

      affected = data?.length || 0
      if (affected < body.post_ids.length) {
        const successIds = new Set(data?.map(p => p.id) || [])
        body.post_ids.forEach(id => {
          if (!successIds.has(id)) failedIds.push(id)
        })
      }
      break
    }

    case 'delete': {
      const { data, error } = await supabase
        .from('blog_posts')
        .delete()
        .in('id', body.post_ids)
        .select('id')

      if (error) {
        console.error('Bulk delete error:', error)
        return NextResponse.json({ error: 'Failed to delete posts' }, { status: 500 })
      }

      affected = data?.length || 0
      if (affected < body.post_ids.length) {
        const successIds = new Set(data?.map(p => p.id) || [])
        body.post_ids.forEach(id => {
          if (!successIds.has(id)) failedIds.push(id)
        })
      }
      break
    }
  }

  const response: BlogBulkActionResponse = {
    success: true,
    affected,
    ...(failedIds.length > 0 && { failed_ids: failedIds }),
  }

  return NextResponse.json(response)
})
