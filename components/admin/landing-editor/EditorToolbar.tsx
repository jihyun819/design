/**
 * Editor Toolbar Component
 *
 * 랜딩 페이지 편집기 상단 툴바
 * - 카테고리 이름 표시
 * - 저장/취소 버튼
 * - 변경사항 상태 표시
 * - 에러 메시지 표시
 */

'use client'

import { Button } from '@/components/ui-base/button'
import { Alert, AlertDescription } from '@/components/ui-base/alert'
import { Undo2, Save, AlertCircle } from 'lucide-react'

interface EditorToolbarProps {
  /** 카테고리 이름 */
  categoryName: string
  /** 저장 중 상태 */
  isSaving: boolean
  /** 변경사항 여부 */
  isDirty: boolean
  /** 저장 에러 메시지 */
  saveError: string | null
  /** 저장 핸들러 */
  onSave: () => void
  /** 취소 핸들러 */
  onCancel: () => void
}

export function EditorToolbar({
  categoryName,
  isSaving,
  isDirty,
  saveError,
  onSave,
  onCancel,
}: EditorToolbarProps) {
  return (
    <div className="border-b bg-white sticky top-0 z-10">
      {/* 헤더 영역 */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-slate-900">랜딩 페이지 편집</h2>
          <span className="text-sm text-muted-foreground">({categoryName})</span>
          {isDirty && (
            <span className="text-xs text-yellow-600 bg-yellow-50 px-2 py-1 rounded-md">
              저장되지 않은 변경사항
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            disabled={!isDirty || isSaving}
          >
            <Undo2 className="size-4 mr-1" />
            되돌리기
          </Button>
          <Button size="sm" onClick={onSave} disabled={!isDirty || isSaving}>
            <Save className="size-4 mr-1" />
            {isSaving ? '저장 중...' : '저장'}
          </Button>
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
    </div>
  )
}
