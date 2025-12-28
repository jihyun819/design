'use client'

import { Button } from '@/components/ui-base/button'
import { BlogBulkActionType } from '@/types/blog'

interface BulkActionBarProps {
  selectedCount: number
  onAction: (action: BlogBulkActionType) => void
  isLoading: boolean
}

export function BulkActionBar({ selectedCount, onAction, isLoading }: BulkActionBarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg border">
      <span className="text-sm text-slate-600 font-medium">
        {selectedCount}개 선택됨
      </span>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="default"
          onClick={() => onAction('publish')}
          disabled={isLoading}
        >
          일괄 발행
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={() => onAction('unpublish')}
          disabled={isLoading}
        >
          초안으로
        </Button>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => onAction('delete')}
          disabled={isLoading}
        >
          삭제
        </Button>
      </div>
    </div>
  )
}
