/**
 * useSEOChecker Hook
 *
 * 블로그 에디터에서 실시간 SEO 분석을 수행하는 커스텀 훅
 *
 * Features:
 * - Debounce로 타이핑 중 과도한 재계산 방지
 * - 입력 변경 시 자동 재분석
 *
 * Usage:
 * ```tsx
 * const seoResult = useSEOChecker({
 *   title: formData.title,
 *   seoTitle: formData.seo_title,
 *   seoDescription: formData.seo_description,
 *   content: formData.content,
 *   excerpt: formData.excerpt,
 *   ogImageUrl: formData.og_image_url,
 *   keywords: formData.seo_keywords || [],
 * })
 * ```
 */

import { useState, useEffect, useMemo } from 'react'
import type { BlogSEOInput, SEOChecklistResult } from '@/types/seo-checker'
import { analyzeBlogSEO } from '@/lib/services/seoCheckerService'

/**
 * SEO 체커 훅
 * @param input - 블로그 SEO 입력 데이터
 * @param debounceMs - 디바운스 시간 (기본: 300ms)
 * @returns SEOChecklistResult | null
 */
export function useSEOChecker(input: BlogSEOInput, debounceMs = 300): SEOChecklistResult | null {
  const [result, setResult] = useState<SEOChecklistResult | null>(null)

  // 입력 값을 JSON 문자열로 변환하여 의존성 비교에 사용
  const inputKey = useMemo(
    () =>
      JSON.stringify({
        title: input.title,
        seoTitle: input.seoTitle,
        seoDescription: input.seoDescription,
        content: input.content.slice(0, 100), // 콘텐츠는 처음 100자만 비교 (성능)
        contentLength: input.content.length,
        excerpt: input.excerpt,
        ogImageUrl: input.ogImageUrl,
        keywords: input.keywords,
      }),
    [input.title, input.seoTitle, input.seoDescription, input.content, input.excerpt, input.ogImageUrl, input.keywords]
  )

  useEffect(() => {
    // 안전한 분석 함수 (에러 발생 시 이전 결과 유지)
    const safeAnalyze = () => {
      try {
        return analyzeBlogSEO(input)
      } catch (error) {
        console.error('SEO analysis error:', error)
        return result // 에러 시 이전 결과 유지
      }
    }

    // 초기 분석 (디바운스 없이)
    if (!result) {
      const analysis = safeAnalyze()
      if (analysis) setResult(analysis)
      return
    }

    // 디바운스로 타이핑 중 과도한 재계산 방지
    const timer = setTimeout(() => {
      const analysis = safeAnalyze()
      if (analysis) setResult(analysis)
    }, debounceMs)

    return () => clearTimeout(timer)
  }, [inputKey, debounceMs])

  return result
}

export default useSEOChecker
