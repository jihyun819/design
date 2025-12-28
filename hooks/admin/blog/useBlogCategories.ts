import { useState, useEffect } from 'react'
import { BlogCategory } from '@/types/blog'

interface UseBlogCategoriesReturn {
  categories: BlogCategory[]
  isLoading: boolean
}

/**
 * 블로그 카테고리 로딩 훅
 * - 카테고리 목록 fetch
 * - 로딩 상태 관리
 */
export function useBlogCategories(): UseBlogCategoriesReturn {
  const [categories, setCategories] = useState<BlogCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch('/api/blog/categories')
        if (response.ok) {
          const data = await response.json()
          setCategories(data.categories || [])
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchCategories()
  }, [])

  return { categories, isLoading }
}