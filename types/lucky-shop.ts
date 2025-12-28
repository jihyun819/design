/**
 * 럭키상점 타입 정의
 *
 * 오행 기반 상품 추천 시스템
 */

// 오행 타입
export type Ohaeng = '목' | '화' | '토' | '금' | '수'

// 나이대 타입
export type AgeGroup = 'all' | 'teen' | 'young' | 'middle' | 'senior'

// 계절 타입
export type Season = 'all' | 'spring' | 'summer' | 'fall' | 'winter'

// 상품 소스 타입
export type ProductSource = 'manual' | 'coupang' | 'naver'

// 오행 속성 응답
export interface OhaengAttributes {
  color?: string
  direction?: string
  season?: string
  taste?: string
  activity?: string
  place?: string
}

// 럭키상점 상품
export interface LuckyShopProduct {
  id: string
  product_id: string
  product_name: string
  price: number
  image_url?: string
  affiliate_url?: string
  description?: string

  // 분류 정보
  ohaeng: Ohaeng
  age_group: AgeGroup
  ohaeng_attributes: OhaengAttributes

  // 메타데이터
  category?: string
  season: Season
  source: ProductSource
  is_hot_deal: boolean
  trend_score: number
}

// 상품 필터
export interface LuckyShopFilter {
  ohaeng?: Ohaeng
  age_group?: AgeGroup
  category?: string
  season?: Season
  is_hot_deal?: boolean
  min_price?: number
  max_price?: number
  limit?: number
  offset?: number
}

// 상품 목록 응답
export interface ProductListResponse {
  products: LuckyShopProduct[]
  total: number
  has_more: boolean
}

// 개인화 추천 요청
export interface PersonalizedRequest {
  user_id?: string
  yongshin?: Ohaeng
  birth_year?: number
  limit?: number
}

// 개인화 추천 응답
export interface PersonalizedResponse {
  products: LuckyShopProduct[]
  recommended_ohaeng: Ohaeng
  age_group: AgeGroup
  reason: string
}

// 트렌드 응답
export interface TrendingResponse {
  products: LuckyShopProduct[]
  trending_categories: string[]
  updated_at: string
}

// 핫딜 응답
export interface HotDealsResponse {
  products: LuckyShopProduct[]
  total_deals: number
}

// 오행 정보 (UI용)
export interface OhaengInfo {
  id: Ohaeng
  name: string
  hanja: string
  color: string
  bgColor: string
  borderColor: string
  textColor: string
  icon: string
  description: string
  keywords: string[]
}

// 오행 정보 매핑
export const OHAENG_INFO: Record<Ohaeng, OhaengInfo> = {
  '목': {
    id: '목',
    name: '목',
    hanja: '木',
    color: '#22C55E', // green-500
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    textColor: 'text-green-400',
    icon: '🌳',
    description: '성장과 발전의 기운',
    keywords: ['자연', '건강', '힐링', '성장'],
  },
  '화': {
    id: '화',
    name: '화',
    hanja: '火',
    color: '#EF4444', // red-500
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    textColor: 'text-red-400',
    icon: '🔥',
    description: '열정과 에너지의 기운',
    keywords: ['열정', '활력', '운동', '에너지'],
  },
  '토': {
    id: '토',
    name: '토',
    hanja: '土',
    color: '#EAB308', // yellow-500
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    textColor: 'text-yellow-400',
    icon: '🏔️',
    description: '안정과 중심의 기운',
    keywords: ['가정', '안정', '편안함', '중심'],
  },
  '금': {
    id: '금',
    name: '금',
    hanja: '金',
    color: '#F5F5F5', // gray-100
    bgColor: 'bg-gray-100/10',
    borderColor: 'border-gray-300/30',
    textColor: 'text-gray-300',
    icon: '⚪',
    description: '정돈과 결단의 기운',
    keywords: ['미니멀', '정리', '깔끔', '고급'],
  },
  '수': {
    id: '수',
    name: '수',
    hanja: '水',
    color: '#3B82F6', // blue-500
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    textColor: 'text-blue-400',
    icon: '💧',
    description: '지혜와 유연함의 기운',
    keywords: ['지혜', '보양', '휴식', '깊이'],
  },
}

// 나이대 라벨
export const AGE_GROUP_LABELS: Record<AgeGroup, string> = {
  all: '전체',
  teen: '10대',
  young: '20대',
  middle: '30~40대',
  senior: '50대+',
}

// 계절 라벨
export const SEASON_LABELS: Record<Season, string> = {
  all: '전체',
  spring: '봄',
  summer: '여름',
  fall: '가을',
  winter: '겨울',
}
