/**
 * Section Editor Component
 *
 * 랜딩 페이지 섹션 편집기 메인 컨테이너
 *
 * SOLID 원칙:
 * - S: 편집기 레이아웃 및 폼 Provider만 담당
 * - O: 새로운 섹션 타입 추가 시 FormComponent만 추가
 * - D: useSectionForm 훅으로 로직 분리
 *
 * 기능:
 * - react-hook-form + zodResolver 사용
 * - section_type에 따라 다른 폼 컴포넌트 렌더링 (placeholder)
 * - 저장 버튼 -> PUT /api/admin/landing-sections/[sectionKey]
 * - 취소 버튼 -> /admin/landing-sections로 이동
 * - 저장되지 않은 변경사항 있으면 beforeunload 경고
 * - 성공/실패 Toast 알림
 */

'use client'

import { useEffect } from 'react'
import { FormProvider } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui-base/button'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Badge } from '@/components/ui-base/badge'
import { Lock, ArrowLeft, Pencil, Save, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useSectionForm } from './hooks/useSectionForm'
import { SectionFormFactory } from './SectionFormFactory'
import type { SectionType } from '@/types/landing-sections'

// =============================================================================
// Types
// =============================================================================

interface SectionEditorProps {
  /** 섹션 키 (API 경로에 사용) */
  sectionKey: string
  /** 섹션 제목 */
  sectionTitle: string
  /** 섹션 타입 (폼 컴포넌트 선택에 사용) */
  sectionType: string
  /** 섹션 설명 */
  sectionDescription: string | null
  /** 초기 콘텐츠 데이터 */
  initialContent: Record<string, unknown>
  /** 읽기 전용 모드 */
  isReadOnly?: boolean
}

// =============================================================================
// Component
// =============================================================================

export function SectionEditor({
  sectionKey,
  sectionTitle,
  sectionType,
  sectionDescription,
  initialContent,
  isReadOnly = false,
}: SectionEditorProps) {
  const router = useRouter()

  const { form, isSaving, saveError, handleSave, handleCancel, isDirty } = useSectionForm({
    sectionKey,
    sectionTitle,
    initialContent,
    isReadOnly,
    onSaveSuccess: () => {
      toast.success('섹션이 저장되었습니다', {
        description: '변경사항이 즉시 반영됩니다',
      })
    },
    onSaveError: (error) => {
      toast.error('저장에 실패했습니다', {
        description: error,
      })
    },
  })

  // 페이지 이탈 경고 (변경사항이 있을 때)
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

  return (
    <FormProvider {...form}>
      <div className="flex flex-col h-[calc(100vh-80px)]">
        {/* 상단 툴바 */}
        <SectionEditorToolbar
          sectionTitle={sectionTitle}
          sectionType={sectionType}
          isSaving={isSaving}
          isDirty={isDirty}
          isReadOnly={isReadOnly}
          saveError={saveError}
          onSave={handleSave}
          onCancel={handleCancel}
        />

        {/* 메인 폼 영역 */}
        <div className="flex-1 overflow-y-auto bg-slate-50 p-6">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* 섹션 정보 카드 */}
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-slate-800">
                      {sectionTitle}
                      {isReadOnly && (
                        <Badge variant="secondary" className="gap-1">
                          <Lock className="size-3" />
                          읽기 전용
                        </Badge>
                      )}
                    </CardTitle>
                    {sectionDescription && (
                      <CardDescription className="mt-1 text-slate-500">{sectionDescription}</CardDescription>
                    )}
                  </div>
                  <Badge variant="outline" className="text-slate-600 border-slate-300">{sectionType}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                {/* section_type에 따른 폼 컴포넌트 렌더링 */}
                <fieldset disabled={isReadOnly}>
                  <SectionFormFactory
                    sectionType={sectionType as SectionType}
                    sectionKey={sectionKey}
                  />
                </fieldset>
              </CardContent>
            </Card>

            {/* 콘텐츠 JSON 미리보기 (개발용) */}
            <Card className="border-slate-200 bg-white">
              <CardHeader>
                <CardTitle className="text-sm text-slate-800">콘텐츠 데이터 (JSON)</CardTitle>
                <CardDescription className="text-slate-500">현재 저장된 콘텐츠 데이터입니다</CardDescription>
              </CardHeader>
              <CardContent>
                <pre className="p-4 bg-slate-100 border border-slate-200 rounded-lg text-xs overflow-x-auto text-slate-700 font-mono">
                  {JSON.stringify(form.watch('content'), null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </FormProvider>
  )
}

// =============================================================================
// Sub Components
// =============================================================================

interface SectionEditorToolbarProps {
  sectionTitle: string
  sectionType: string
  isSaving: boolean
  isDirty: boolean
  isReadOnly: boolean
  saveError: string | null
  onSave: () => void
  onCancel: () => void
}

function SectionEditorToolbar({
  sectionTitle,
  sectionType,
  isSaving,
  isDirty,
  isReadOnly,
  saveError,
  onSave,
  onCancel,
}: SectionEditorToolbarProps) {
  return (
    <div className="border-b border-slate-200 bg-white sticky top-0 z-10">
      {/* 헤더 영역 */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={onCancel} className="gap-1 text-slate-600 hover:text-slate-900">
            <ArrowLeft className="size-4" />
            목록으로
          </Button>
          <div className="h-6 w-px bg-slate-200" />
          <div className="flex items-center gap-2">
            <Pencil className="size-4 text-slate-400" />
            <h2 className="text-lg font-semibold text-slate-800">{sectionTitle}</h2>
            <Badge variant="outline" className="text-xs text-slate-600 border-slate-300">
              {sectionType}
            </Badge>
          </div>
          {isDirty && !isReadOnly && (
            <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 px-2 py-1 rounded-md">
              저장되지 않은 변경사항
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isReadOnly && (
            <Button size="sm" onClick={onSave} disabled={!isDirty || isSaving}>
              <Save className="size-4 mr-1" />
              {isSaving ? '저장 중...' : '저장'}
            </Button>
          )}
        </div>
      </div>

      {/* 에러 메시지 */}
      {saveError && (
        <div className="px-4 pb-4">
          <Alert variant="destructive">
            <AlertCircle className="size-4" />
            <AlertDescription>{saveError}</AlertDescription>
          </Alert>
        </div>
      )}

      {/* 읽기 전용 알림 */}
      {isReadOnly && (
        <div className="px-4 pb-4">
          <Alert>
            <Lock className="size-4" />
            <AlertDescription>
              이 섹션은 시스템에서 관리되어 직접 편집할 수 없습니다.
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  )
}

