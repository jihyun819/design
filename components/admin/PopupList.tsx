/**
 * PopupList Component
 *
 * 프로모션 팝업 목록 및 CRUD 관리
 */

'use client'

import { useState, useCallback } from 'react'
import { Plus, Upload, MoreVertical, Pencil, ExternalLink, Trash2 } from 'lucide-react'
import Image from 'next/image'
import { PromotionPopup } from '@/types/admin/popup'
import { Button } from '@/components/ui-base/button'
import { Card, CardContent } from '@/components/ui-base/card'
// Note: Button is still used for header "팝업 추가" button and empty state button
import { Switch } from '@/components/ui-base/switch'
import { Badge } from '@/components/ui-base/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui-base/dropdown-menu'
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

import { PopupForm } from './PopupForm'
import { adminApi } from '@/lib/api-client'
import { toast } from 'sonner'

interface PopupListProps {
  initialPopups: PromotionPopup[]
}

export function PopupList({ initialPopups }: PopupListProps) {
  const [popups, setPopups] = useState<PromotionPopup[]>(initialPopups)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit'>('create')
  const [editingPopup, setEditingPopup] = useState<PromotionPopup | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deletingPopupId, setDeletingPopupId] = useState<string | null>(null)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  // CREATE
  const handleCreate = () => {
    setFormMode('create')
    setEditingPopup(null)
    setIsFormOpen(true)
  }

  // EDIT
  const handleEdit = (popup: PromotionPopup) => {
    setFormMode('edit')
    setEditingPopup(popup)
    setIsFormOpen(true)
  }

  // DELETE
  const handleDeleteClick = (popupId: string) => {
    setDeletingPopupId(popupId)
    setDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!deletingPopupId) return

    try {
      const response = await adminApi.delete(`/api/admin/popups/${deletingPopupId}`)

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete popup')
      }

      setPopups((prev) => prev.filter((p) => p.id !== deletingPopupId))
      toast.success('팝업이 삭제되었습니다.')
    } catch (error) {
      console.error('Delete error:', error)
      toast.error(error instanceof Error ? error.message : '삭제 중 오류가 발생했습니다.')
    } finally {
      setDeleteDialogOpen(false)
      setDeletingPopupId(null)
    }
  }

  // TOGGLE ACTIVE
  const handleToggleActive = async (popupId: string, currentActive: boolean) => {
    try {
      setTogglingId(popupId)

      const response = await adminApi.put(`/api/admin/popups/${popupId}`, {
        is_active: !currentActive,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update popup')
      }

      setPopups((prev) =>
        prev.map((p) => (p.id === popupId ? { ...p, is_active: !currentActive } : p))
      )

      toast.success(`팝업이 ${!currentActive ? '활성화' : '비활성화'}되었습니다.`)
    } catch (error) {
      console.error('Toggle active error:', error)
      toast.error(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.')
    } finally {
      setTogglingId(null)
    }
  }

  // FORM SUBMIT (with file upload)
  const handleFormSubmit = useCallback(async (formData: FormData | Record<string, unknown>) => {
    try {
      setIsSubmitting(true)

      let response: Response
      let result: { popup: PromotionPopup; error?: string }

      if (formMode === 'create') {
        // 파일 업로드인 경우 FormData 사용
        if (formData instanceof FormData) {
          response = await fetch('/api/admin/popups/upload', {
            method: 'POST',
            body: formData,
          })
        } else {
          response = await adminApi.post('/api/admin/popups', formData)
        }

        result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to create popup')
        }

        setPopups((prev) => [...prev, result.popup].sort((a, b) => a.display_order - b.display_order))
        toast.success('팝업이 추가되었습니다.')
      } else if (formMode === 'edit' && editingPopup) {
        response = await adminApi.put(`/api/admin/popups/${editingPopup.id}`, formData)
        result = await response.json()

        if (!response.ok) {
          throw new Error(result.error || 'Failed to update popup')
        }

        setPopups((prev) =>
          prev.map((p) => (p.id === editingPopup.id ? result.popup : p))
            .sort((a, b) => a.display_order - b.display_order)
        )
        toast.success('팝업이 수정되었습니다.')
      }

      setIsFormOpen(false)
      setEditingPopup(null)
    } catch (error) {
      console.error('Form submit error:', error)
      toast.error(error instanceof Error ? error.message : '저장 중 오류가 발생했습니다.')
    } finally {
      setIsSubmitting(false)
    }
  }, [formMode, editingPopup])

  // 팝업 상태 표시
  const getStatusBadge = (popup: PromotionPopup) => {
    const now = new Date()
    const start = popup.start_date ? new Date(popup.start_date) : null
    const end = popup.end_date ? new Date(popup.end_date) : null

    if (!popup.is_active) {
      return <Badge variant="secondary">비활성</Badge>
    }

    if (start && now < start) {
      return <Badge variant="outline">예약됨</Badge>
    }

    if (end && now > end) {
      return <Badge variant="destructive">종료됨</Badge>
    }

    return <Badge className="bg-green-500">활성</Badge>
  }

  // 날짜 포맷
  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">프로모션 팝업</h1>
          <p className="text-sm text-slate-500 mt-1">
            랜딩 페이지에 표시될 프로모션 팝업을 관리합니다
          </p>
        </div>
        <Button onClick={handleCreate} className="gap-2">
          <Plus className="size-4" />
          팝업 추가
        </Button>
      </div>

      {/* 팝업 그리드 */}
      {popups.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Upload className="size-12 text-slate-300 mb-4" />
            <p className="text-slate-500 mb-4">등록된 팝업이 없습니다</p>
            <Button onClick={handleCreate} variant="outline" className="gap-2">
              <Plus className="size-4" />
              첫 팝업 추가하기
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {popups.map((popup) => (
            <Card key={popup.id} className="overflow-hidden">
              <div className="relative aspect-[4/3] bg-slate-100">
                <Image
                  src={popup.image_url}
                  alt={popup.title}
                  fill
                  className="object-cover"
                />
                {/* 상태 배지 */}
                <div className="absolute top-2 left-2">
                  {getStatusBadge(popup)}
                </div>
                {/* 액션 메뉴 */}
                <div className="absolute top-2 right-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger className="inline-flex items-center justify-center size-8 rounded-md bg-white/90 hover:bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-slate-200">
                      <MoreVertical className="size-4 text-slate-700" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => handleEdit(popup)}>
                        <Pencil className="size-4 mr-2" />
                        수정
                      </DropdownMenuItem>
                      {popup.link_url && (
                        <DropdownMenuItem
                          onClick={() => window.open(popup.link_url!, '_blank')}
                        >
                          <ExternalLink className="size-4 mr-2" />
                          링크 열기
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => handleDeleteClick(popup.id)}
                        className="text-red-600"
                      >
                        <Trash2 className="size-4 mr-2" />
                        삭제
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-900 truncate">{popup.title}</h3>
                  <Switch
                    checked={popup.is_active}
                    onCheckedChange={() => handleToggleActive(popup.id, popup.is_active)}
                    disabled={togglingId === popup.id}
                  />
                </div>
                <div className="text-xs text-slate-500 space-y-1">
                  <p>시작: {formatDate(popup.start_date ?? null)}</p>
                  <p>종료: {formatDate(popup.end_date ?? null)}</p>
                  {popup.link_url && (
                    <p className="truncate">링크: {popup.link_url}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 팝업 생성/수정 폼 */}
      <PopupForm
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        mode={formMode}
        popup={editingPopup}
        onSubmit={handleFormSubmit}
        isSubmitting={isSubmitting}
      />

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>팝업 삭제</AlertDialogTitle>
            <AlertDialogDescription>
              이 팝업을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700"
            >
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
