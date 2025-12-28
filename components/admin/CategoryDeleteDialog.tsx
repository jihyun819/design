/**
 * CategoryDeleteDialog Component
 *
 * 카테고리 삭제 확인 다이얼로그
 *
 * SOLID 원칙:
 * - S: 카테고리 삭제 확인만 담당
 * - I: 필요한 props만 받음 (id, onConfirm, onCancel)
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

interface CategoryDeleteDialogProps {
  isOpen: boolean
  categoryName: string
  onConfirm: () => void
  onCancel: () => void
}

export function CategoryDeleteDialog({
  isOpen,
  categoryName,
  onConfirm,
  onCancel,
}: CategoryDeleteDialogProps) {
  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>카테고리 삭제</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              <strong className="text-slate-900">{categoryName}</strong> 카테고리를 삭제하시겠습니까?
            </p>
            <p className="text-red-600 text-sm">
              ⚠️ 이 카테고리를 사용하는 상품이 있으면 삭제할 수 없습니다.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onCancel}>취소</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
          >
            삭제
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
