/**
 * Giftshop Types
 *
 * 기프티쇼 UI 컴포넌트 타입 정의
 */

// 기프티콘 상품 카테고리
export type GiftCategory =
  | 'all'
  | 'coffee'
  | 'convenience'
  | 'chicken'
  | 'pizza'
  | 'bakery'
  | 'icecream'
  | 'restaurant'
  | 'etc'

// 카테고리 라벨 맵
export const CATEGORY_LABELS: Record<GiftCategory, string> = {
  all: '전체',
  coffee: '커피',
  convenience: '편의점',
  chicken: '치킨',
  pizza: '피자',
  bakery: '베이커리',
  icecream: '아이스크림',
  restaurant: '외식',
  etc: '기타',
}

// 가격대 필터
export type PriceRange = 'all' | 'under1000' | '1000to3000' | '3000to5000' | 'over5000'

// 가격대 라벨 맵
export const PRICE_RANGE_LABELS: Record<PriceRange, string> = {
  all: '전체',
  under1000: '1,000P 이하',
  '1000to3000': '1,000~3,000P',
  '3000to5000': '3,000~5,000P',
  over5000: '5,000P 이상',
}

// 정렬 옵션
export type SortOption = 'popular' | 'price_asc' | 'price_desc'

// 정렬 옵션 라벨 맵
export const SORT_OPTION_LABELS: Record<SortOption, string> = {
  popular: '인기순',
  price_asc: '가격 낮은순',
  price_desc: '가격 높은순',
}

// 기프티콘 상품 (확장)
export interface GiftProduct {
  goodsNo: number
  goodsCode: string
  goodsImgB: string
  goodsImgS?: string
  goodsComName: string
  goodsName: string
  brandName?: string   // 브랜드명 (카테고리 분류에 사용)
  brandCode?: string
  salePrice: number
  pointCost: number
  realPrice?: number
  goodsStateName?: string
  categoryName?: string
  categoryNo?: number
  category?: GiftCategory // 서버에서 매핑된 카테고리
  description?: string
  validDays?: number
  usageInfo?: string
  popularity?: number // 인기도 점수 (정렬용)
}

// 검색/필터 상태
export interface GiftshopFilterState {
  searchQuery: string
  category: GiftCategory
  priceRange: PriceRange
  sortBy: SortOption
}

// 교환 상태
export type ExchangeStatus = 'pending' | 'processing' | 'completed' | 'failed'

// 교환 상태 라벨 맵
export const EXCHANGE_STATUS_LABELS: Record<ExchangeStatus, string> = {
  pending: '대기중',
  processing: '처리중',
  completed: '완료',
  failed: '실패',
}

// 교환 내역 아이템
export interface ExchangeHistoryItem {
  id: string
  userId: string
  goodsCode: string
  goodsName: string
  goodsImgB?: string
  goodsComName: string
  pointCost: number
  phoneNumber: string
  status: ExchangeStatus
  giftishowTrNo?: string // 기프티쇼 거래번호
  errorMessage?: string
  createdAt: string
  completedAt?: string
}

// ProductSearchFilter Props
export interface ProductSearchFilterProps {
  filters: GiftshopFilterState
  onFiltersChange: (filters: GiftshopFilterState) => void
  productCount?: number
  className?: string
}

// ProductDetailModal Props
export interface ProductDetailModalProps {
  product: GiftProduct | null
  open: boolean
  onOpenChange: (open: boolean) => void
  userBalance: number
  onExchange: (product: GiftProduct) => void
  isExchanging?: boolean
}

// ExchangeStatusTracker Props
export interface ExchangeStatusTrackerProps {
  item: ExchangeHistoryItem
  onResend?: (item: ExchangeHistoryItem) => void
  isResending?: boolean
}

// 필터 유틸리티 함수 타입
export type FilterProductsFn = (
  products: GiftProduct[],
  filters: GiftshopFilterState
) => GiftProduct[]

// 가격대 범위 체크 함수
export function isInPriceRange(pointCost: number, priceRange: PriceRange): boolean {
  switch (priceRange) {
    case 'all':
      return true
    case 'under1000':
      return pointCost <= 1000
    case '1000to3000':
      return pointCost > 1000 && pointCost <= 3000
    case '3000to5000':
      return pointCost > 3000 && pointCost <= 5000
    case 'over5000':
      return pointCost > 5000
    default:
      return true
  }
}

// 브랜드명 → 카테고리 매핑 (실제 기프티쇼 API 데이터 기반)
const BRAND_CATEGORY_MAP: Record<string, GiftCategory> = {
  // 치킨
  'BBQ': 'chicken',
  'BHC': 'chicken',
  '굽네치킨': 'chicken',
  '노랑통닭': 'chicken',
  '교촌치킨': 'chicken',
  '네네치킨': 'chicken',
  '페리카나': 'chicken',
  '또래오래': 'chicken',
  '호식이두마리치킨': 'chicken',
  '처갓집': 'chicken',
  '지코바': 'chicken',
  '푸라닭': 'chicken',
  '멕시카나': 'chicken',
  '60계치킨': 'chicken',
  '바른치킨': 'chicken',
  '자담치킨': 'chicken',

  // 피자
  '피나치공': 'pizza',
  '도미노피자': 'pizza',
  '파파존스': 'pizza',
  '피자헛': 'pizza',
  '미스터피자': 'pizza',
  '피자알볼로': 'pizza',
  '피자마루': 'pizza',
  '반올림피자': 'pizza',

  // 커피
  '스타벅스': 'coffee',
  '이디야커피': 'coffee',
  '투썸플레이스': 'coffee',
  '공차': 'coffee',
  '메가커피': 'coffee',
  '빽다방': 'coffee',
  '할리스': 'coffee',
  '엔제리너스': 'coffee',
  '폴바셋': 'coffee',
  '블루보틀': 'coffee',
  '커피빈': 'coffee',
  '탐앤탐스': 'coffee',
  '파스쿠찌': 'coffee',
  '더벤티': 'coffee',
  '컴포즈커피': 'coffee',
  '매머드커피': 'coffee',

  // 편의점
  'CU': 'convenience',
  '세븐일레븐': 'convenience',
  'GS25': 'convenience',
  '이마트24': 'convenience',
  '미니스톱': 'convenience',

  // 외식
  '명륜진사갈비': 'restaurant',
  '아웃백': 'restaurant',
  '빕스': 'restaurant',
  '애슐리': 'restaurant',
  '버거킹': 'restaurant',
  '맥도날드': 'restaurant',
  '롯데리아': 'restaurant',
  '맘스터치': 'restaurant',
  'KFC': 'restaurant',
  '서브웨이': 'restaurant',

  // 아이스크림
  '요거트아이스크림의 정석': 'icecream',
  '배스킨라빈스': 'icecream',
  '하겐다즈': 'icecream',
  '나뚜루': 'icecream',
  '설빙': 'icecream',

  // 베이커리
  '파리바게뜨': 'bakery',
  '뚜레쥬르': 'bakery',
  '던킨': 'bakery',
  '크리스피크림': 'bakery',

  // 기타
  '카카오 선물하기 상품권': 'etc',
  '올리브영': 'etc',
  '메가박스': 'etc',
}

// 카테고리 매칭 함수 (brandName 기반 매핑)
export function matchCategory(text: string | undefined, category: GiftCategory): boolean {
  if (category === 'all') return true
  if (!text) return false

  // 1. 브랜드명으로 직접 매핑 체크
  const directCategory = BRAND_CATEGORY_MAP[text]
  if (directCategory) {
    return directCategory === category
  }

  // 2. 부분 일치로 브랜드 찾기
  const normalizedText = text.toLowerCase()
  for (const [brand, cat] of Object.entries(BRAND_CATEGORY_MAP)) {
    if (normalizedText.includes(brand.toLowerCase()) || brand.toLowerCase().includes(normalizedText)) {
      return cat === category
    }
  }

  // 3. etc 카테고리: 어떤 브랜드에도 매칭되지 않으면 etc
  if (category === 'etc') {
    const allBrands = Object.keys(BRAND_CATEGORY_MAP)
    const matched = allBrands.some(brand =>
      normalizedText.includes(brand.toLowerCase()) || brand.toLowerCase().includes(normalizedText)
    )
    return !matched
  }

  return false
}
