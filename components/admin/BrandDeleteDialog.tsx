/**
 * BrandDeleteDialog Component
 *
 * 브랜드 비활성화 확인 다이얼로그
 */

'use client'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui-base/alert-dialog'

interface BrandDeleteDialogProps {
  isOpen: boolean
  brandName: string
  onConfirm: () => void
  onCancel: () => void
}

export function BrandDeleteDialog({
  isOpen,
  brandName,
  onConfirm,
  onCancel,
}: BrandDeleteDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={() => onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>브랜드를 비활성화하시겠습니까?</AlertDialogTitle>
          <AlertDialogDescription>
            <strong>&quot;{brandName}&quot;</strong> 브랜드가 비활성화됩니다.
            <br />
            비활성화된 브랜드는 기프트샵에서 &quot;기타&quot; 카테고리로 분류됩니다.
            <br />
            언제든지 다시 활성화할 수 있습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>취소</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700"
          >
            비활성화
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}