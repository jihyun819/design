/**
 * LuckyShopProductList Component
 *
 * 럭키상점 상품 목록 및 CRUD 관리
 *
 * SOLID 원칙:
 * - S: 상품 목록 표시 및 CRUD 조율만 담당 (훅으로 로직 분리)
 * - O: 새로운 액션 추가 시 기존 코드 수정 최소화
 * - D: 훅 추상화를 통한 느슨한 결합
 */

'use client'

import {
  Plus,
  MoreVertical,
  Pencil,
  Trash2,
  Search,
  ExternalLink,
  Flame,
  TrendingUp,
  TreePine,
  Flame as FireIcon,
  Mountain,
  Coins,
  Droplets,
} from 'lucide-react'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { Input } from '@/components/ui-base/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui-base/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui-base/dropdown-menu'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui-base/select'
import { Switch } from '@/components/ui-base/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui-base/dialog'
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
import { Label } from '@/components/ui-base/label'
import { Textarea } from '@/components/ui-base/textarea'
import {
  useProductList,
  useProductFilters,
  useProductForm,
  useProductMutations,
  type ShopProduct,
  type ProductFormData,
} from '@/hooks/admin/lucky-shop'

// ============================================================================
// Constants
// ============================================================================

const OHAENG_INFO = {
  목: { color: 'bg-green-100 text-green-700 border-green-200', icon: TreePine, label: '목(木)' },
  화: { color: 'bg-red-100 text-red-700 border-red-200', icon: FireIcon, label: '화(火)' },
  토: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', icon: Mountain, label: '토(土)' },
  금: { color: 'bg-slate-100 text-slate-700 border-slate-200', icon: Coins, label: '금(金)' },
  수: { color: 'bg-blue-100 text-blue-700 border-blue-200', icon: Droplets, label: '수(水)' },
} as const

const AGE_GROUP_LABELS = {
  all: '전체',
  teen: '10대',
  young: '20대',
  middle: '30~40대',
  senior: '50대+',
} as const

const SEASON_LABELS = {
  all: '전체',
  spring: '봄',
  summer: '여름',
  fall: '가을',
  winter: '겨울',
} as const

// ============================================================================
// Component
// ============================================================================

interface LuckyShopProductListProps {
  initialProducts: ShopProduct[]
}

export function LuckyShopProductList({ initialProducts }: LuckyShopProductListProps) {
  // 상품 목록 상태
  const {
    products,
    addProduct,
    updateProduct,
    removeProduct,
    updateProductField,
    totalCount,
    activeCount,
  } = useProductList({ initialProducts })

  // 필터 상태
  const {
    filteredProducts,
    ohaengStats,
    filters,
    setSearchQuery,
    setOhaengFilter,
    setAgeFilter,
    setShowInactive,
  } = useProductFilters({ products })

  // CRUD 작업
  const {
    togglingId,
    deleteDialogOpen,
    toggleActive,
    toggleHotDeal,
    openDeleteDialog,
    closeDeleteDialog,
    confirmDelete,
    saveProduct,
  } = useProductMutations({
    onProductAdd: addProduct,
    onProductUpdate: updateProduct,
    onProductRemove: removeProduct,
    onProductFieldUpdate: updateProductField,
  })

  // 폼 상태
  const {
    isOpen: isFormOpen,
    mode: formMode,
    formData,
    isSubmitting,
    openCreateForm,
    openEditForm,
    closeForm,
    updateField,
    submitForm,
  } = useProductForm({
    onSubmit: saveProduct,
  })

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">럭키상점 상품 관리</h1>
          <p className="text-sm text-slate-500 mt-1">
            총 {totalCount}개 상품 (활성: {activeCount}개)
          </p>
        </div>
        <Button onClick={openCreateForm}>
          <Plus className="size-4 mr-2" />
          상품 추가
        </Button>
      </div>

      {/* 오행별 통계 */}
      <div className="flex flex-wrap gap-2">
        {Object.entries(OHAENG_INFO).map(([ohaeng, info]) => {
          const Icon = info.icon
          return (
            <Badge
              key={ohaeng}
              variant="outline"
              className={`${info.color} border cursor-pointer ${
                filters.ohaengFilter === ohaeng ? 'ring-2 ring-offset-2' : ''
              }`}
              onClick={() =>
                setOhaengFilter(filters.ohaengFilter === ohaeng ? 'all' : ohaeng)
              }
            >
              <Icon className="size-3 mr-1" />
              {info.label}: {ohaengStats[ohaeng as keyof typeof ohaengStats] || 0}
            </Badge>
          )
        })}
      </div>

      {/* 필터 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center bg-slate-50 p-4 rounded-lg">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-slate-400" />
          <Input
            placeholder="상품명 또는 ID로 검색..."
            value={filters.searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filters.ohaengFilter} onValueChange={setOhaengFilter}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="오행" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 오행</SelectItem>
            {Object.entries(OHAENG_INFO).map(([key, info]) => (
              <SelectItem key={key} value={key}>
                {info.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filters.ageFilter} onValueChange={setAgeFilter}>
          <SelectTrigger className="w-[130px]">
            <SelectValue placeholder="나이대" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 나이</SelectItem>
            {Object.entries(AGE_GROUP_LABELS).map(([key, label]) => (
              <SelectItem key={key} value={key}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2">
          <Switch
            checked={filters.showInactive}
            onCheckedChange={setShowInactive}
            id="show-inactive"
          />
          <Label htmlFor="show-inactive" className="text-sm">
            비활성 포함
          </Label>
        </div>
      </div>

      {/* 테이블 */}
      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[60px]">이미지</TableHead>
              <TableHead>상품명</TableHead>
              <TableHead className="w-[80px]">오행</TableHead>
              <TableHead className="w-[80px]">나이대</TableHead>
              <TableHead className="w-[100px] text-right">가격</TableHead>
              <TableHead className="w-[80px] text-center">핫딜</TableHead>
              <TableHead className="w-[80px] text-center">트렌드</TableHead>
              <TableHead className="w-[80px] text-center">활성</TableHead>
              <TableHead className="w-[60px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-8 text-slate-500">
                  등록된 상품이 없습니다
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => (
                <ProductRow
                  key={product.id}
                  product={product}
                  togglingId={togglingId}
                  onEdit={openEditForm}
                  onDelete={openDeleteDialog}
                  onToggleActive={toggleActive}
                  onToggleHotDeal={toggleHotDeal}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* 상품 폼 다이얼로그 */}
      <ProductFormDialog
        isOpen={isFormOpen}
        mode={formMode}
        formData={formData}
        isSubmitting={isSubmitting}
        onClose={closeForm}
        onUpdateField={updateField}
        onSubmit={submitForm}
      />

      {/* 삭제 확인 다이얼로그 */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={closeDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>상품을 삭제하시겠습니까?</AlertDialogTitle>
            <AlertDialogDescription>
              이 작업은 되돌릴 수 없습니다. 상품이 영구적으로 삭제됩니다.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>취소</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              삭제
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

// ============================================================================
// Sub-components
// ============================================================================

interface ProductRowProps {
  product: ShopProduct
  togglingId: string | null
  onEdit: (product: ShopProduct) => void
  onDelete: (id: string) => void
  onToggleActive: (id: string, current: boolean) => void
  onToggleHotDeal: (id: string, current: boolean) => void
}

function ProductRow({
  product,
  togglingId,
  onEdit,
  onDelete,
  onToggleActive,
  onToggleHotDeal,
}: ProductRowProps) {
  const ohaengInfo = OHAENG_INFO[product.ohaeng as keyof typeof OHAENG_INFO]
  const OhaengIcon = ohaengInfo?.icon || TreePine

  return (
    <TableRow className={!product.is_active ? 'opacity-50' : ''}>
      <TableCell>
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.product_name}
            className="w-10 h-10 rounded object-cover"
          />
        ) : (
          <div className="w-10 h-10 rounded bg-slate-100 flex items-center justify-center">
            <OhaengIcon className="size-4 text-slate-400" />
          </div>
        )}
      </TableCell>
      <TableCell>
        <div className="max-w-[200px]">
          <p className="font-medium truncate">{product.product_name}</p>
          <p className="text-xs text-slate-500 truncate">{product.product_id}</p>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className={ohaengInfo?.color}>
          <OhaengIcon className="size-3 mr-1" />
          {product.ohaeng}
        </Badge>
      </TableCell>
      <TableCell>
        <span className="text-sm">
          {AGE_GROUP_LABELS[product.age_group as keyof typeof AGE_GROUP_LABELS] || '전체'}
        </span>
      </TableCell>
      <TableCell className="text-right font-medium">
        {product.price.toLocaleString()}원
      </TableCell>
      <TableCell className="text-center">
        <button
          onClick={() => onToggleHotDeal(product.id, product.is_hot_deal || false)}
          disabled={togglingId === product.id}
          className="p-1 rounded hover:bg-slate-100 transition-colors"
        >
          <Flame
            className={`size-5 ${
              product.is_hot_deal ? 'text-orange-500 fill-orange-500' : 'text-slate-300'
            }`}
          />
        </button>
      </TableCell>
      <TableCell className="text-center">
        <div className="flex items-center justify-center gap-1">
          <TrendingUp
            className={`size-4 ${
              (product.trend_score || 0) >= 70 ? 'text-green-500' : 'text-slate-300'
            }`}
          />
          <span className="text-xs">{product.trend_score || 0}</span>
        </div>
      </TableCell>
      <TableCell className="text-center">
        <Switch
          checked={product.is_active || false}
          onCheckedChange={() => onToggleActive(product.id, product.is_active || false)}
          disabled={togglingId === product.id}
        />
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon">
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => onEdit(product)}>
              <Pencil className="size-4 mr-2" />
              수정
            </DropdownMenuItem>
            {product.affiliate_url && (
              <DropdownMenuItem asChild>
                <a href={product.affiliate_url} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4 mr-2" />
                  링크 열기
                </a>
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onDelete(product.id)} className="text-red-600">
              <Trash2 className="size-4 mr-2" />
              삭제
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  )
}

interface ProductFormDialogProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  formData: ProductFormData
  isSubmitting: boolean
  onClose: () => void
  onUpdateField: <K extends keyof ProductFormData>(field: K, value: ProductFormData[K]) => void
  onSubmit: () => void
}

function ProductFormDialog({
  isOpen,
  mode,
  formData,
  isSubmitting,
  onClose,
  onUpdateField,
  onSubmit,
}: ProductFormDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'create' ? '상품 추가' : '상품 수정'}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="product_name">상품명 *</Label>
              <Input
                id="product_name"
                value={formData.product_name}
                onChange={(e) => onUpdateField('product_name', e.target.value)}
                placeholder="상품 이름"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price">가격 *</Label>
              <Input
                id="price"
                type="number"
                value={formData.price}
                onChange={(e) => onUpdateField('price', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ohaeng">오행 *</Label>
              <Select
                value={formData.ohaeng}
                onValueChange={(v) => v && onUpdateField('ohaeng', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(OHAENG_INFO).map(([key, info]) => (
                    <SelectItem key={key} value={key}>
                      {info.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="age_group">나이대</Label>
              <Select
                value={formData.age_group}
                onValueChange={(v) => v && onUpdateField('age_group', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(AGE_GROUP_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="image_url">이미지 URL</Label>
            <Input
              id="image_url"
              value={formData.image_url}
              onChange={(e) => onUpdateField('image_url', e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="affiliate_url">쿠팡 링크 (Affiliate URL)</Label>
            <Input
              id="affiliate_url"
              value={formData.affiliate_url}
              onChange={(e) => onUpdateField('affiliate_url', e.target.value)}
              placeholder="https://link.coupang.com/..."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">설명</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => onUpdateField('description', e.target.value)}
              placeholder="상품 설명..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">카테고리</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => onUpdateField('category', e.target.value)}
                placeholder="건강, 패션 등"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="season">시즌</Label>
              <Select
                value={formData.season}
                onValueChange={(v) => v && onUpdateField('season', v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(SEASON_LABELS).map(([key, label]) => (
                    <SelectItem key={key} value={key}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="trend_score">트렌드 점수</Label>
              <Input
                id="trend_score"
                type="number"
                min={0}
                max={100}
                value={formData.trend_score}
                onChange={(e) => onUpdateField('trend_score', parseInt(e.target.value) || 0)}
              />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="is_hot_deal"
                checked={formData.is_hot_deal}
                onCheckedChange={(v) => onUpdateField('is_hot_deal', v)}
              />
              <Label htmlFor="is_hot_deal">핫딜</Label>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            취소
          </Button>
          <Button onClick={onSubmit} disabled={isSubmitting}>
            {isSubmitting ? '저장 중...' : mode === 'create' ? '추가' : '수정'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
