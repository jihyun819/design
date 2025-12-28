import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { BlogPostInput } from '@/types/blog'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'

// 한글 -> 로마자 변환 (간단한 구현)
const koreanToSlug = (text: string): string => {
  const cho = ['g', 'kk', 'n', 'd', 'tt', 'r', 'm', 'b', 'pp', 's', 'ss', '', 'j', 'jj', 'ch', 'k', 't', 'p', 'h']
  const jung = ['a', 'ae', 'ya', 'yae', 'eo', 'e', 'yeo', 'ye', 'o', 'wa', 'wae', 'oe', 'yo', 'u', 'wo', 'we', 'wi', 'yu', 'eu', 'ui', 'i']
  const jong = ['', 'k', 'k', 'k', 'n', 'n', 'n', 'd', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'l', 'm', 'p', 'p', 's', 's', 's', 'ng', 'j', 'j', 'k', 't', 'p', 'h']

  let result = ''

  for (const char of text) {
    const code = char.charCodeAt(0)

    if (code >= 0xAC00 && code <= 0xD7A3) {
      const offset = code - 0xAC00
      const choIndex = Math.floor(offset / 588)
      const jungIndex = Math.floor((offset % 588) / 28)
      const jongIndex = offset % 28
      result += cho[choIndex] + jung[jungIndex] + jong[jongIndex]
    } else if (/[a-zA-Z0-9]/.test(char)) {
      result += char.toLowerCase()
    } else if (char === ' ') {
      result += '-'
    }
  }

  return result.replace(/-+/g, '-').replace(/^-|-$/g, '')
}

export interface BlogPostFormData extends BlogPostInput {
  seo_keywords?: string[]
}

const DEFAULT_CONTENT = `## 첫 번째 섹션 제목

여기에 첫 번째 문단을 작성하세요. 충분한 내용을 담아주세요.


두 번째 문단입니다. 문단 사이에 빈 줄 2개를 넣으면 여백이 생깁니다.


### 소제목

소제목 아래의 내용입니다. **강조하고 싶은 부분**은 이렇게 표시됩니다.

- 리스트 항목 1
- 리스트 항목 2
- 리스트 항목 3


> 인용문은 이렇게 표시됩니다. 중요한 내용을 강조할 때 사용하세요.


## 두 번째 섹션

새로운 섹션의 내용을 작성하세요.
`

const INITIAL_FORM_DATA: BlogPostFormData = {
  title: '',
  slug: '',
  content: DEFAULT_CONTENT,
  excerpt: '',
  category_id: '',
  is_published: true,
  seo_title: '',
  seo_description: '',
  seo_keywords: [],
  og_image_url: '',
}

interface UseBlogPostFormReturn {
  formData: BlogPostFormData
  isSaving: boolean
  updateField: <K extends keyof BlogPostFormData>(field: K, value: BlogPostFormData[K]) => void
  updateTitle: (title: string) => void
  handleSubmit: (e: React.FormEvent) => Promise<void>
  navigateToList: () => void
}

/**
 * 블로그 글 작성 폼 훅
 * - 폼 상태 관리
 * - 제목 변경 시 자동 slug/seo_title 생성
 * - 폼 제출 로직
 */
export function useBlogPostForm(): UseBlogPostFormReturn {
  const router = useRouter()
  const [formData, setFormData] = useState<BlogPostFormData>(INITIAL_FORM_DATA)
  const [isSaving, setIsSaving] = useState(false)

  const updateField = <K extends keyof BlogPostFormData>(field: K, value: BlogPostFormData[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const updateTitle = (title: string) => {
    setFormData((prev) => ({
      ...prev,
      title,
      slug: koreanToSlug(title),
      seo_title: title,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await adminApi.post('/api/admin/blog', {
        title: formData.title,
        slug: formData.slug,
        content: formData.content,
        excerpt: formData.excerpt,
        category_id: formData.category_id || null,
        seo_title: formData.seo_title,
        seo_description: formData.seo_description,
        og_image_url: formData.og_image_url,
        is_published: formData.is_published,
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to create blog post')
      }

      toast.success('블로그 글이 생성되었습니다')
      router.push('/admin/blog')
    } catch (error) {
      console.error('Failed to create blog post:', error)
      toast.error(error instanceof Error ? error.message : '블로그 글 생성에 실패했습니다.')
    } finally {
      setIsSaving(false)
    }
  }

  const navigateToList = () => {
    router.push('/admin/blog')
  }

  return {
    formData,
    isSaving,
    updateField,
    updateTitle,
    handleSubmit,
    navigateToList,
  }
}