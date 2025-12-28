/**
 * Landing Content Editor Component
 *
 * Split View 랜딩 페이지 편집기 메인 컨테이너
 *
 * 레이아웃:
 * - 데스크톱 (>= 1024px): Split View (45% 편집 / 55% 미리보기)
 * - 모바일/태블릿: 탭 전환 (편집/미리보기)
 *
 * 기능:
 * - react-hook-form Provider 제공
 * - 저장/취소 액션 처리
 * - 페이지 이탈 경고 (변경사항 있을 때)
 */

'use client'

import { useEffect, useState } from 'react'
import { FormProvider } from 'react-hook-form'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import { Pencil, Eye } from 'lucide-react'
import { useLandingContentForm } from './hooks/useLandingContentForm'
import { EditorToolbar } from './EditorToolbar'
import { EditorFormPanel } from './EditorFormPanel'
import { LandingContentPreview } from './LandingContentPreview'
import { LandingContent } from '@/types/admin/products'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface LandingContentEditorProps {
  /** 카테고리 ID */
  categoryId: string
  /** 카테고리 이름 */
  categoryName: string
  /** 초기 데이터 */
  initialData: LandingContent | null
}

export function LandingContentEditor({
  categoryId,
  categoryName,
  initialData,
}: LandingContentEditorProps) {
  const router = useRouter()
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit')

  const { form, isSaving, saveError, handleSave, handleCancel, isDirty } =
    useLandingContentForm({
      categoryId,
      initialData,
      onSaveSuccess: () => {
        toast.success('랜딩 페이지가 저장되었습니다', {
          description: '변경사항이 즉시 반영됩니다',
        })
      },
    })

  // watch()로 실시간 값 구독 (Preview 전달용)
  const watchedValues = form.watch()

  // 페이지 이탈 경고
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isDirty])

  // 취소 시 목록으로 돌아가기
  const handleCancelAndBack = () => {
    if (isDirty) {
      if (!confirm('저장되지 않은 변경사항이 있습니다. 정말 나가시겠습니까?')) {
        return
      }
    }
    router.push('/admin/products')
  }

  return (
    <FormProvider {...form}>
      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* 상단 툴바 */}
        <EditorToolbar
          categoryName={categoryName}
          isSaving={isSaving}
          isDirty={isDirty}
          saveError={saveError}
          onSave={handleSave}
          onCancel={handleCancelAndBack}
        />

        {/* 데스크톱: Split View */}
        <div className="hidden lg:flex flex-1 overflow-hidden">
          {/* 좌측: 편집 폼 (45%) */}
          <div className="w-[45%] border-r overflow-y-auto bg-slate-50">
            <EditorFormPanel />
          </div>

          {/* 우측: 미리보기 (55%) */}
          <div className="w-[55%] overflow-y-auto bg-slate-100">
            <LandingContentPreview data={watchedValues} />
          </div>
        </div>

        {/* 모바일/태블릿: 탭 전환 */}
        <div className="lg:hidden flex-1 flex flex-col overflow-hidden">
          <Tabs
            value={mobileTab}
            onValueChange={(v) => setMobileTab(v as 'edit' | 'preview')}
            className="flex-1 flex flex-col"
          >
            <TabsList className="mx-4 mt-4 grid grid-cols-2 mb-4">
              <TabsTrigger value="edit">
                <Pencil className="size-4" />
                편집
              </TabsTrigger>
              <TabsTrigger value="preview">
                <Eye className="size-4" />
                미리보기
              </TabsTrigger>
            </TabsList>
            <TabsContent value="edit" className="flex-1 overflow-y-auto bg-slate-50">
              <EditorFormPanel />
            </TabsContent>
            <TabsContent value="preview" className="flex-1 overflow-y-auto bg-slate-100">
              <LandingContentPreview data={watchedValues} />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </FormProvider>
  )
}