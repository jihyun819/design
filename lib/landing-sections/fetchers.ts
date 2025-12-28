/**
 * 랜딩 페이지 섹션 데이터 fetcher 함수들
 * Server Component에서 사용
 */

import { createServerSupabaseClient } from '@/lib/supabase/server'
import type { LandingSectionRow, LandingSection } from '@/types/landing-sections'

/**
 * 모든 활성화된 랜딩 섹션을 display_order 순으로 가져오기
 */
export async function getAllActiveSections(): Promise<LandingSectionRow[]> {
  const supabase = await createServerSupabaseClient()

  const { data: sections, error } = await supabase
    .from('landing_sections')
    .select('id, section_key, section_type, content, display_order')
    .eq('is_active', true)
    .order('display_order', { ascending: true })

  if (error) {
    console.error('Failed to fetch landing sections:', error)
    return []
  }

  return (sections as LandingSectionRow[]) || []
}

/**
 * 특정 section_key로 섹션 가져오기
 */
export async function getSectionByKey(sectionKey: string): Promise<LandingSectionRow | null> {
  const supabase = await createServerSupabaseClient()

  const { data: section, error } = await supabase
    .from('landing_sections')
    .select('id, section_key, section_type, content, display_order')
    .eq('section_key', sectionKey)
    .eq('is_active', true)
    .single()

  if (error) {
    console.error(`Failed to fetch section ${sectionKey}:`, error)
    return null
  }

  return section as LandingSectionRow
}

/**
 * 섹션 키 배열로 여러 섹션을 한 번에 가져오기
 */
export async function getSectionsByKeys(sectionKeys: string[]): Promise<Record<string, LandingSectionRow>> {
  const supabase = await createServerSupabaseClient()

  const { data: sections, error } = await supabase
    .from('landing_sections')
    .select('id, section_key, section_type, content, display_order')
    .in('section_key', sectionKeys)
    .eq('is_active', true)

  if (error) {
    console.error('Failed to fetch sections:', error)
    return {}
  }

  // section_key를 키로 하는 객체로 변환
  const sectionsMap: Record<string, LandingSectionRow> = {}
  sections?.forEach((section) => {
    sectionsMap[section.section_key] = section as LandingSectionRow
  })

  return sectionsMap
}

/**
 * 타입별로 섹션 필터링
 */
export function filterSectionsByType<T extends LandingSection>(
  sections: LandingSectionRow[],
  sectionType: string
): T[] {
  return sections.filter((s) => s.section_type === sectionType) as unknown as T[]
}