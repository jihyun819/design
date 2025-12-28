/**
 * Blog Types
 *
 * 블로그 포스트 및 카테고리 관련 타입
 */

export interface BlogCategory {
  id: string
  name: string
  slug: string
  description?: string
  order_index: number
  created_at: string
  updated_at: string
}

export interface BlogPost {
  id: string
  title: string
  slug: string
  content: string // MDX content
  excerpt?: string
  category_id: string
  category?: BlogCategory
  author_id: string
  status: 'draft' | 'published'
  seo_title?: string
  seo_description?: string
  seo_keywords?: string[]
  og_image_url?: string
  published_at?: string
  created_at: string
  updated_at: string
}

export interface BlogPostFormData {
  title: string
  slug: string
  content: string
  excerpt?: string
  category_id: string
  status: 'draft' | 'published'
  seo_title?: string
  seo_description?: string
  seo_keywords?: string[]
  og_image_url?: string
}
