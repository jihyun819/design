/**
 * Landing Section Edit Page (Server Component)
 *
 * 개별 랜딩 섹션 편집 페이지
 *
 * SOLID 원칙:
 * - S: 데이터 로드 및 조건부 렌더링만 담당
 * - D: Supabase 클라이언트 추상화 활용
 *
 * 기능:
 * - [sectionKey] 파라미터로 개별 섹션 조회
 * - 섹션이 없으면 notFound() 호출
 * - is_editable이 false면 읽기전용 모드
 * - SectionEditor에 초기 데이터 전달
 */

import { notFound } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { SectionEditor } from '@/components/admin/landing-sections/SectionEditor'
import type { LandingSectionRow } from '@/types/landing-sections'

interface PageParams {
  params: Promise<{ sectionKey: string }>
}

export async function generateMetadata({ params }: PageParams) {
  const { sectionKey } = await params
  const section = await getSection(sectionKey)

  if (!section) {
    return {
      title: '섹션을 찾을 수 없습니다 | 럭키베리 관리자',
    }
  }

  return {
    title: `${section.section_title} 편집 | 럭키베리 관리자`,
    description: section.section_description || `${section.section_title} 섹션을 편집합니다`,
  }
}

async function getSection(sectionKey: string): Promise<LandingSectionRow | null> {
  const supabase = await createServerSupabaseClient()

  const { data, error } = await supabase
    .from('landing_sections')
    .select('*')
    .eq('section_key', sectionKey)
    .single()

  if (error) {
    if (error.code === 'PGRST116') {
      // Not found
      return null
    }
    console.error('Failed to fetch landing section:', error)
    return null
  }

  return data
}

export default async function LandingSectionEditPage({ params }: PageParams) {
  const { sectionKey } = await params
  const section = await getSection(sectionKey)

  // 섹션이 없으면 404
  if (!section) {
    notFound()
  }

  // is_editable이 false인 경우 읽기전용 모드로 전달
  const isReadOnly = !section.is_editable

  return (
    <div className="h-full">
      <SectionEditor
        sectionKey={section.section_key}
        sectionTitle={section.section_title}
        sectionType={section.section_type}
        sectionDescription={section.section_description}
        initialContent={section.content}
        isReadOnly={isReadOnly}
      />
    </div>
  )
}
