/**
 * Admin Review Keyword Rules Page
 *
 * 외부 리뷰 검증용 키워드 룰 관리 페이지
 */

'use client'

import { useEffect } from 'react'
import { ArrowLeft, Tag, RefreshCw, Plus, AlertCircle, Pencil, Trash2 } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui-base/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Badge } from '@/components/ui-base/badge'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui-base/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui-base/table'
import { Switch } from '@/components/ui-base/switch'

// Hooks
import {
  useKeywordRules,
  useKeywordRuleForm,
  useKeywordRuleMutations,
} from '@/hooks/admin/review-keyword-rules'

// Types & Utils
import { TARGET_OPTIONS, CONDITION_OPTIONS } from '@/types/admin/review-keyword-rules'
import { getConditionBadge, getTargetLabel } from '@/utils/admin/review-keyword-rules'

// =============================================================================
// Component
// =============================================================================

export default function ReviewKeywordRulesPage() {
  const router = useRouter()

  // Hooks
  const { rules, loading, fetchRules } = useKeywordRules()

  const {
    formData,
    setFormData,
    editingRule,
    isDialogOpen,
    setIsDialogOpen,
    saving,
    openCreateDialog,
    openEditDialog,
    handleSave,
  } = useKeywordRuleForm({
    rulesCount: rules.length,
    onSaveSuccess: fetchRules,
  })

  const {
    deleteConfirmId,
    setDeleteConfirmId,
    handleDelete,
    handleToggleActive,
  } = useKeywordRuleMutations({
    onMutationSuccess: fetchRules,
  })

  // Initial fetch
  useEffect(() => {
    fetchRules()
  }, [fetchRules])

  // =============================================================================
  // Render
  // =============================================================================

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => router.back()}>
            <ArrowLeft className="size-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Tag className="size-6" />
              리뷰 키워드 룰 관리
            </h1>
            <p className="text-muted-foreground">
              외부 리뷰 검증 시 사용되는 키워드 매칭 규칙을 관리합니다
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchRules} disabled={loading}>
            <RefreshCw className={`size-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </Button>
          <Button onClick={openCreateDialog}>
            <Plus className="size-4 mr-2" />
            새 룰 추가
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <AlertCircle className="size-4" />
            체크리스트 기반 키워드 검증 안내
          </CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground space-y-2">
          <p className="font-semibold text-foreground">검증 방식: 모든 규칙 통과 시 자동 승인</p>
          <div className="space-y-1">
            <p><strong>any_required</strong>: 키워드 중 1개 이상이 min_count회 이상 출현</p>
            <p><strong>all_required</strong>: 모든 키워드가 각각 min_count회 이상 출현</p>
          </div>
        </CardContent>
      </Card>

      {/* Rules Table */}
      <Card>
        <CardHeader>
          <CardTitle>키워드 룰 목록</CardTitle>
          <CardDescription>총 {rules.length}개의 룰이 등록되어 있습니다</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8 text-muted-foreground">로딩 중...</div>
          ) : rules.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              등록된 키워드 룰이 없습니다
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">순서</TableHead>
                  <TableHead>룰 이름</TableHead>
                  <TableHead>대상</TableHead>
                  <TableHead>조건</TableHead>
                  <TableHead>키워드</TableHead>
                  <TableHead className="w-[80px]">최소 횟수</TableHead>
                  <TableHead className="w-[80px]">활성</TableHead>
                  <TableHead className="w-[100px]">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rules.map((rule) => (
                  <TableRow key={rule.id} className={!rule.is_active ? 'opacity-50' : ''}>
                    <TableCell>{rule.display_order}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{rule.rule_name}</div>
                        <div className="text-xs text-muted-foreground">{rule.rule_id}</div>
                      </div>
                    </TableCell>
                    <TableCell>{getTargetLabel(rule.target)}</TableCell>
                    <TableCell>{getConditionBadge(rule.condition)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1 max-w-[200px]">
                        {rule.keywords.slice(0, 5).map((kw, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{kw}</Badge>
                        ))}
                        {rule.keywords.length > 5 && (
                          <Badge variant="outline" className="text-xs">+{rule.keywords.length - 5}</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{rule.min_count}회</Badge>
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={rule.is_active}
                        onCheckedChange={() => handleToggleActive(rule)}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => openEditDialog(rule)}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => setDeleteConfirmId(rule.id)}>
                          <Trash2 className="size-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingRule ? '키워드 룰 수정' : '새 키워드 룰 추가'}</DialogTitle>
            <DialogDescription>
              외부 리뷰 검증 시 사용할 키워드 매칭 규칙을 설정합니다
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="rule_id">룰 ID *</Label>
                <Input
                  id="rule_id"
                  value={formData.rule_id}
                  onChange={(e) => setFormData({ ...formData, rule_id: e.target.value })}
                  placeholder="brand_required"
                  disabled={!!editingRule}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rule_name">룰 이름 *</Label>
                <Input
                  id="rule_name"
                  value={formData.rule_name}
                  onChange={(e) => setFormData({ ...formData, rule_name: e.target.value })}
                  placeholder="브랜드 키워드"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>검사 대상 *</Label>
                <Select
                  value={formData.target}
                  onValueChange={(value) => {
                    if (value) setFormData({ ...formData, target: value as 'title' | 'content' | 'both' })
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TARGET_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>매칭 조건 *</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value) => {
                    if (value) setFormData({ ...formData, condition: value as 'any_required' | 'all_required' | 'any_optional' | 'none' })
                  }}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {CONDITION_OPTIONS.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="keywords">키워드 * (쉼표로 구분)</Label>
              <Textarea
                id="keywords"
                value={formData.keywords}
                onChange={(e) => setFormData({ ...formData, keywords: e.target.value })}
                placeholder="럭키베리, luckberry, 운세"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">설명</Label>
              <Input
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="룰에 대한 설명"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="min_count">최소 출현 횟수 *</Label>
                <Input
                  id="min_count"
                  type="number"
                  value={formData.min_count}
                  onChange={(e) => setFormData({ ...formData, min_count: parseInt(e.target.value) || 1 })}
                  min={1}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="display_order">정렬 순서</Label>
                <Input
                  id="display_order"
                  type="number"
                  value={formData.display_order}
                  onChange={(e) => setFormData({ ...formData, display_order: parseInt(e.target.value) || 0 })}
                  min={0}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">활성화</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>취소</Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? '저장 중...' : '저장'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>룰 삭제 확인</DialogTitle>
            <DialogDescription>
              이 키워드 룰을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>취소</Button>
            <Button
              variant="destructive"
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
            >
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
