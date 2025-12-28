import { createServiceRoleClient } from '@/lib/supabase/storage'

// ISR: 5분마다 재검증 (admin_settings 변경이 자주 일어나지 않으므로)
export const revalidate = 300

import { HomeJsonLd } from '@/components/landing/HomeJsonLd'
import { PageHeader } from '@/components/layout/PageHeader'

// Dynamic Import 래퍼: Client Component에서 dynamic() 사용
// → 초기 번들 크기 감소 (팝업/배너 기능은 동일하게 작동)
import { PromotionPopup, FloatingBanner } from '@/components/landing/DynamicLandingComponents'
import Link from 'next/link'
import Image from 'next/image'
import type { TimerSettings, FloatingBannerSettings, LandingImageSettings, LandingStatsSettings } from '@/types/database'
import { getAllActiveSections } from '@/lib/landing-sections/fetchers'
import type { LandingSectionRow } from '@/types/landing-sections'
import type { ProductPricing } from '@/types/landing'
import { PRODUCTS, PRODUCT_NAMES } from '@/constants/products'

// 동적 섹션 렌더러
import { DynamicSectionRenderer } from '@/components/landing/DynamicSectionRenderer'

async function getAdminSettingsWithFeaturedCategory() {
  const supabase = await createServiceRoleClient()

  // 모든 설정을 병렬로 가져오기 (pricing_settings 제거 - 상품 가격으로 통합)
  const [timerResult, floatingBannerResult, imagesResult, landingStatsResult] = await Promise.all([
    supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'timer_settings')
      .single(),
    supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'floating_banner_settings')
      .single(),
    supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'landing_images')
      .single(),
    supabase
      .from('admin_settings')
      .select('setting_value')
      .eq('setting_key', 'landing_stats')
      .single(),
  ])

  const floatingBanner = floatingBannerResult.data?.setting_value as FloatingBannerSettings | null

  // featuredCategory 조회 (같은 supabase 클라이언트 재사용)
  let featuredCategory = null
  if (floatingBanner?.featured_category_id) {
    const { data: category } = await supabase
      .from('product_categories')
      .select('id, name, price, discount_price, slug')
      .eq('id', floatingBanner.featured_category_id)
      .eq('is_active', true)
      .single()
    featuredCategory = category
  }

  // 기본 랜딩 통계값
  const defaultLandingStats: LandingStatsSettings = {
    total_users: 2847,
    average_rating: 4.8,
    satisfaction_rate: 97,
    remaining_slots: 73,
    total_slots: 500,
    purchased_count: 427,
    average_generation_time: '3분 42초',
    experience_years: 15,
  }

  return {
    timer: timerResult.data?.setting_value as TimerSettings | null,
    floatingBanner,
    images: imagesResult.data?.setting_value as LandingImageSettings | null,
    featuredCategory,
    landingStats: landingStatsResult.data?.setting_value
      ? { ...defaultLandingStats, ...(landingStatsResult.data.setting_value as LandingStatsSettings) }
      : defaultLandingStats,
  }
}

// 프로모션 팝업 데이터 가져오기
async function getActivePopups() {
  const supabase = await createServiceRoleClient()
  const now = new Date().toISOString()

  const { data: popups } = await supabase
    .from('promotion_popups')
    .select('id, image_url, link_url, link_target, show_today_close, display_order, banner_type')
    .eq('is_active', true)
    .eq('banner_type', 'popup')
    .or(`start_date.is.null,start_date.lte.${now}`)
    .or(`end_date.is.null,end_date.gte.${now}`)
    .order('display_order', { ascending: true })

  return popups || []
}

// 상단 배너 데이터 가져오기
async function getActiveTopBanner() {
  const supabase = await createServiceRoleClient()
  const now = new Date().toISOString()

  const { data: banner } = await supabase
    .from('promotion_popups')
    .select('id, image_url, link_url, link_target')
    .eq('is_active', true)
    .eq('banner_type', 'top_banner')
    .or(`start_date.is.null,start_date.lte.${now}`)
    .or(`end_date.is.null,end_date.gte.${now}`)
    .order('display_order', { ascending: true })
    .limit(1)
    .maybeSingle()

  return banner
}

export default async function Home() {
  // 병렬로 데이터 가져오기 (featuredCategory도 함께 조회하여 클라이언트 재사용)
  const [settings, popups, topBanner, sections] = await Promise.all([
    getAdminSettingsWithFeaturedCategory(),
    getActivePopups(),
    getActiveTopBanner(),
    getAllActiveSections(),
  ])

  // 기본값 설정
  const timerSettings: TimerSettings = settings.timer || {
    duration_minutes: 60,
    end_time: null,
    fallback_discount_percentage: 10,
    fallback_message: '오늘만 특별 할인!',
  }

  const floatingBannerSettings: FloatingBannerSettings = settings.floatingBanner || {
    featured_category_id: null,
    is_enabled: true,
    banner_text: null,
  }

  // featuredCategory는 이미 settings에 포함됨 (클라이언트 재사용으로 최적화)
  const featuredCategory = settings.featuredCategory

  // 가격 정보: featuredCategory(상품)에서 추출 (기존 pricing_settings 대체)
  const pricingSettings: ProductPricing = featuredCategory
    ? {
        productId: featuredCategory.id,
        productName: featuredCategory.name,
        regular_price: featuredCategory.price,
        discounted_price: featuredCategory.discount_price || featuredCategory.price,
        discount_percentage: featuredCategory.discount_price
          ? Math.round((1 - featuredCategory.discount_price / featuredCategory.price) * 100)
          : 0,
      }
    : {
        // fallback: 상품이 선택되지 않았을 때 기본값
        productId: PRODUCTS.SAJU_REPORT,
        productName: PRODUCT_NAMES[PRODUCTS.SAJU_REPORT],
        regular_price: 58000,
        discounted_price: 29800,
        discount_percentage: 49,
      }

  // 섹션 데이터를 section_key로 매핑
  const sectionsMap: Record<string, LandingSectionRow> = {}
  sections.forEach((section) => {
    sectionsMap[section.section_key] = section
  })

  // 랜딩 통계 (admin_settings에서 가져온 값)
  const landingStats = settings.landingStats

  return (
    <>
      {/* JSON-LD 구조화된 데이터 (Organization, WebSite, FAQPage) */}
      <HomeJsonLd faqContent={sectionsMap['faq']?.content as unknown as import('@/types/landing-sections').FAQContent | undefined} />

      <div className="min-h-screen bg-[#000000] flex justify-center">
      {/* 모바일 비율 컨테이너 */}
      <div className="w-full max-w-md min-h-screen bg-[#0F0F1A] relative">
        {/* Sticky 헤더 영역 */}
        <div className="sticky top-0 z-50">
          {/* 상단 배너 (프로모션 이미지가 있는 경우에만) */}
          {topBanner && (
            <div className="bg-[#1A1A2E] border-b border-[#C5A572]/20">
              <a
                href={topBanner.link_url || '#'}
                target={topBanner.link_target || '_self'}
                rel={topBanner.link_target === '_blank' ? 'noopener noreferrer' : undefined}
                className="block"
              >
                <div className="relative w-full h-[80px] sm:h-[100px] md:h-[120px]">
                  <Image
                    src={topBanner.image_url}
                    alt="프로모션 배너"
                    fill
                    sizes="(max-width: 448px) 100vw, 448px"
                    className="object-cover"
                    priority
                  />
                </div>
              </a>
            </div>
          )}
          {/* 헤더 - 로고 + 네비게이션 */}
          <PageHeader />
        </div>

        {/* Main Content - DB display_order 기반 동적 렌더링 */}
        <main>
          <DynamicSectionRenderer
            sections={sections}
            pricing={pricingSettings}
            sectionsMap={sectionsMap}
            landingStats={landingStats}
          />
        </main>

        {/* 프로모션 팝업 */}
        {popups.length > 0 && <PromotionPopup popups={popups} />}

        {/* 하단 플로팅 배너 */}
        {floatingBannerSettings.is_enabled && featuredCategory && (
          <FloatingBanner
            product={featuredCategory}
            timerDurationMinutes={timerSettings.duration_minutes}
            timerEndTime={timerSettings.end_time}
            bannerText={floatingBannerSettings.banner_text}
            remainingSlots={landingStats.remaining_slots}
          />
        )}

        {/* Footer */}
        <footer className="bg-[#1A1A2E] border-t border-[#C5A572]/20 py-8 px-4 pb-24">
          <div className="text-center text-sm text-[#9B9BAB]">
            <p className="mb-2 text-[#F5EFE6]">&copy; 2026 럭키베리 운세 풀이</p>
            <p className="text-xs mb-4">
              검증된 실전 사례 기반 AI 사주 운세 분석 서비스
            </p>
            <div className="border-t border-[#C5A572]/20 pt-4 mt-4 text-xs space-y-1">
              <p className="font-semibold text-[#D4B896] mb-2">주식회사 비해피</p>
              <p>Company Reg. 224-88-02373</p>
              <p>CEO 이도경</p>
              <p>Network Reg. 제 2025 -충남아산-0016 호</p>
              <p className="mt-2">충청남도 아산시 배방읍 희망로46번길 45-11, 305호</p>
              <p className="mt-2">
                <a href="mailto:setmefree15@naver.com" className="hover:text-[#D4B896] underline">E-mail setmefree15@naver.com</a>
              </p>
              <p>
                <a href="tel:070-4578-4998" className="hover:text-[#D4B896] underline">Tel 070-4578-4998</a>
              </p>
              <div className="mt-4 pt-4 border-t border-[#C5A572]/20 flex justify-center gap-4">
                <Link href="/terms" className="hover:text-[#D4B896] underline">이용약관</Link>
                <span className="text-[#9B9BAB]">|</span>
                <Link href="/privacy" className="hover:text-[#D4B896] underline">개인정보처리방침</Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
    </>
  )
}
