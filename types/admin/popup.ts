/**
 * Promotion Popup Types
 *
 * 프로모션 팝업 모달 관련 타입
 */

export type BannerType = 'image' | 'text'

export interface PromotionPopup {
  id: string
  title: string
  banner_type: BannerType
  banner_content?: string | null
  image_url: string
  storage_path?: string | null
  link_url?: string | null
  link_target: '_self' | '_blank'
  start_date?: string | null
  end_date?: string | null
  is_active: boolean
  show_today_close: boolean
  display_order: number
  created_at: string
  updated_at: string
}

export interface PromotionPopupFormData {
  title: string
  banner_type?: BannerType
  banner_content?: string
  image_url: string
  storage_path?: string
  link_url?: string
  link_target?: '_self' | '_blank'
  start_date?: string | null
  end_date?: string | null
  is_active?: boolean
  show_today_close?: boolean
  display_order?: number
}

/**
 * Floating Banner Settings
 *
 * 하단 플로팅 배너 설정 (admin_settings에 저장)
 */
export interface FloatingBannerSettings {
  featured_category_id: string | null
  is_enabled: boolean
  banner_text?: string | null // 배너에 표시할 커스텀 문구 (예: "연말 최대 혜택 마감까지")
}
