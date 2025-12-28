import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/storage'
import { checkAdminAuth } from '@/lib/admin'
import { BlogListResponse, BlogPostInput, BlogAutomationSettings } from '@/types/blog'

// 기본 자동화 설정
const DEFAULT_AUTOMATION_SETTINGS: BlogAutomationSettings = {
  auto_publish_enabled: false,
  min_seo_score_for_auto_publish: 70,
  notify_on_new_ai_post: true,
  default_category_id: null,
}

/**
 * 블로그 자동화 설정 조회
 */
async function getBlogAutomationSettings(): Promise<BlogAutomationSettings> {
  const supabase = await createServiceRoleClient()
  const { data } = await supabase
    .from('admin_settings')
    .select('setting_value')
    .eq('setting_key', 'blog_automation')
    .single()

  if (!data?.setting_value) {
    return DEFAULT_AUTOMATION_SETTINGS
  }

  return {
    ...DEFAULT_AUTOMATION_SETTINGS,
    ...(data.setting_value as object),
  }
}

/**
 * API 키 또는 관리자 세션 인증 체크
 * Blog Bot에서 X-API-Key 헤더로 인증 가능
 */
async function checkAuth(request: NextRequest): Promise<{ isAuthorized: boolean; isApiKey: boolean }> {
  // 1. API 키 인증 체크
  const apiKey = request.headers.get('X-API-Key')
  if (apiKey) {
    const validApiKey = process.env.BLOG_BOT_API_KEY
    if (apiKey === validApiKey) {
      return { isAuthorized: true, isApiKey: true }
    }
    return { isAuthorized: false, isApiKey: true }
  }

  // 2. 기존 관리자 세션 인증
  const adminCheck = await checkAdminAuth()
  return { isAuthorized: adminCheck.isAdmin, isApiKey: false }
}

/**
 * GET /api/admin/blog
 * 관리자용 블로그 목록 조회 (초안 포함)
 *
 * Query Parameters:
 * - category_id: 카테고리 필터
 * - search: 제목/내용 검색
 * - page: 페이지 번호 (default: 1)
 * - limit: 페이지당 개수 (default: 10)
 * - is_published: 발행 상태 필터 (true/false/all, default: all)
 *
 * Authentication:
 * - Admin session (기존)
 * - X-API-Key header (Blog Bot용)
 */
export async function GET(request: NextRequest) {
  // 인증 체크 (API 키 또는 관리자 세션)
  const auth = await checkAuth(request)
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { error: auth.isApiKey ? 'Invalid API key' : 'Unauthorized' },
      { status: 401 }
    )
  }

  const supabase = await createServiceRoleClient()
  const { searchParams } = new URL(request.url)

  // 필터 파라미터 추출
  const category_id = searchParams.get('category_id')
  const search = searchParams.get('search')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '10')
  const is_published = searchParams.get('is_published')
  const source = searchParams.get('source') // 'ai', 'manual', 'all'
  const min_seo_score = searchParams.get('min_seo_score')
  const offset = (page - 1) * limit

  // 쿼리 빌더
  let query = supabase
    .from('blog_posts')
    .select('*, category:blog_categories(*)', { count: 'exact' })
    .order('created_at', { ascending: false })

  // 발행 상태 필터
  if (is_published === 'true') {
    query = query.eq('is_published', true)
  } else if (is_published === 'false') {
    query = query.eq('is_published', false)
  }
  // 'all' 또는 없으면 필터링 안 함

  // 소스 필터 (AI / 수동)
  if (source && source !== 'all') {
    query = query.eq('source', source)
  }

  // SEO 점수 필터
  if (min_seo_score) {
    query = query.gte('seo_score', parseInt(min_seo_score))
  }

  // 카테고리 필터
  if (category_id) {
    query = query.eq('category_id', category_id)
  }

  // 검색 필터
  if (search) {
    query = query.or(`title.ilike.%${search}%,content.ilike.%${search}%`)
  }

  // 페이지네이션
  query = query.range(offset, offset + limit - 1)

  const { data: posts, error, count } = await query

  if (error) {
    console.error('Failed to fetch admin blog posts:', error)
    return NextResponse.json(
      { error: 'Failed to fetch blog posts' },
      { status: 500 }
    )
  }

  const response: BlogListResponse = {
    posts: posts || [],
    total: count || 0,
    page,
    limit,
    has_more: (count || 0) > offset + limit,
  }

  return NextResponse.json(response)
}

/**
 * POST /api/admin/blog
 * 블로그 생성
 *
 * Authentication:
 * - Admin session (기존)
 * - X-API-Key header (Blog Bot용)
 */
export async function POST(request: NextRequest) {
  // 인증 체크 (API 키 또는 관리자 세션)
  const auth = await checkAuth(request)
  if (!auth.isAuthorized) {
    return NextResponse.json(
      { error: auth.isApiKey ? 'Invalid API key' : 'Unauthorized' },
      { status: 401 }
    )
  }

  const supabase = await createServiceRoleClient()
  const body: BlogPostInput = await request.json()

  // 필수 필드 검증 (slug는 자동 생성 가능)
  if (!body.title || !body.content) {
    return NextResponse.json(
      { error: 'Missing required fields: title, content' },
      { status: 400 }
    )
  }

  // Slug 자동 생성 (없으면 title에서 생성)
  let slug = body.slug
  if (!slug) {
    // 한글 제거, 특수문자 제거, 공백을 하이픈으로
    slug = body.title
      .toLowerCase()
      .replace(/[가-힣]/g, '') // 한글 제거
      .replace(/[^a-z0-9\s-]/g, '') // 특수문자 제거
      .replace(/\s+/g, '-') // 공백을 하이픈으로
      .replace(/-+/g, '-') // 연속 하이픈 제거
      .trim()

    // 빈 슬러그면 타임스탬프 사용
    if (!slug || slug === '-') {
      slug = `post-${Date.now()}`
    }

    // 슬러그 길이 제한
    slug = slug.substring(0, 100)
  }

  // Slug 중복 체크
  const { data: existing } = await supabase
    .from('blog_posts')
    .select('id')
    .eq('slug', slug)
    .single()

  if (existing) {
    return NextResponse.json(
      { error: 'Slug already exists. Please use a different slug.' },
      { status: 409 }
    )
  }

  // AI 소스일 경우 자동 발행 설정 확인
  let shouldPublish = body.is_published || false
  if (body.source === 'ai') {
    const settings = await getBlogAutomationSettings()

    if (settings.auto_publish_enabled) {
      // 자동 발행 모드: SEO 점수가 기준 이상이면 바로 발행
      const seoScore = body.seo_score ?? 0
      shouldPublish = seoScore >= settings.min_seo_score_for_auto_publish
    } else {
      // 수동 승인 모드: 무조건 초안으로 저장
      shouldPublish = false
    }

    // 기본 카테고리 설정 (카테고리 미지정 시)
    if (!body.category_id && settings.default_category_id) {
      body.category_id = settings.default_category_id
    }
  }

  // 블로그 생성
  const insertData = {
    title: body.title,
    slug,
    content: body.content,
    excerpt: body.excerpt,
    category_id: body.category_id,
    seo_title: body.seo_title,
    seo_description: body.seo_description,
    og_image_url: body.og_image_url,
    is_published: shouldPublish,
    published_at: shouldPublish ? new Date().toISOString() : null,
    // AI 관련 필드
    source: body.source || 'manual',
    seo_score: body.seo_score,
    ai_metadata: body.ai_metadata,
  }

  const { data: post, error } = await supabase
    .from('blog_posts')
    .insert(insertData)
    .select('*, category:blog_categories(*)')
    .single()

  if (error) {
    console.error('Failed to create blog post:', error)
    return NextResponse.json(
      { error: 'Failed to create blog post' },
      { status: 500 }
    )
  }

  return NextResponse.json(post, { status: 201 })
}
