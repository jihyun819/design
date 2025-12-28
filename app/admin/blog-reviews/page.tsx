/**
 * Admin Blog Reviews Page
 *
 * 블로그 리뷰 관리 통합 페이지
 * - 외부 리뷰 검증 탭
 * - 키워드 룰 관리 탭
 *
 * SOLID 원칙:
 * - S: 블로그 리뷰 관련 관리 기능 통합
 * - O: 새 탭 추가 시 기존 코드 수정 최소화
 */

'use client'

import { Suspense } from 'react'
import { FileCheck, Tag } from 'lucide-react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui-base/tabs'

import { ExternalReviewsTab } from './components/ExternalReviewsTab'
import { KeywordRulesTab } from './components/KeywordRulesTab'

function BlogReviewsContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const tab = searchParams.get('tab') || 'reviews'

  const handleTabChange = (value: string) => {
    router.push(`/admin/blog-reviews?tab=${value}`)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">블로그 리뷰</h2>
        <p className="text-slate-600">외부 블로그 리뷰 검증 및 키워드 룰을 관리합니다</p>
      </div>

      <Tabs value={tab} onValueChange={handleTabChange} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md mb-6">
          <TabsTrigger value="reviews">
            <FileCheck className="size-4" />
            리뷰 검증
          </TabsTrigger>
          <TabsTrigger value="rules">
            <Tag className="size-4" />
            키워드 룰
          </TabsTrigger>
        </TabsList>

        <TabsContent value="reviews">
          <ExternalReviewsTab />
        </TabsContent>

        <TabsContent value="rules">
          <KeywordRulesTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}

export default function AdminBlogReviewsPage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-64">로딩 중...</div>}>
      <BlogReviewsContent />
    </Suspense>
  )
}
