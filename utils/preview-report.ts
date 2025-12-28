/**
 * Admin Report Preview 유틸리티
 */
import type { ReportDetail, CustomerInfoBasic, ProductCategory, ReportStatus, SajuData } from '@/types/report'
import { SIJU_DATA } from '@/constants/preview-report'

export interface PreviewFormData {
  name: string
  birthYear: string
  birthMonth: string
  birthDay: string
  selectedSiju: number
  gender: 'male' | 'female'
  isLunar: boolean
}

/**
 * API 응답을 사용자 리포트와 동일한 ReportDetail 형식으로 변환
 *
 * /calculate 응답: { success, message, data, l1_result, l2_result, l3_result }
 * /calculate-full 응답: { success, message, data: { l1_result, l3_result, gpt_sections, ... } }
 */
export function convertToReportDetail(
  apiResponse: Record<string, unknown>,
  formData: PreviewFormData
): ReportDetail {
  const now = new Date().toISOString()
  const birthDate = `${formData.birthYear}-${formData.birthMonth.padStart(2, '0')}-${formData.birthDay.padStart(2, '0')}`

  // 고객 정보 (ReportHeader에서 사용)
  const customerInfo: CustomerInfoBasic = {
    id: 'preview',
    name: formData.name || '미리보기',
    birth_date: birthDate,
    birth_time: SIJU_DATA[formData.selectedSiju].name,
    is_lunar: formData.isLunar,
    gender: formData.gender,
  }

  // 카테고리 정보
  const category: ProductCategory = {
    id: 'preview',
    name: '사주 미리보기',
    description: '관리자 테스트용',
  }

  // API 응답 구조 파악 (calculate vs calculate-full)
  const dataField = apiResponse.data as Record<string, unknown> | undefined
  const isFullResponse = dataField && typeof dataField === 'object' && ('l1_result' in dataField || 'sections' in dataField)

  // L1 결과 추출 (두 가지 구조 모두 지원)
  const l1Result = isFullResponse
    ? (dataField?.l1_result as Record<string, unknown> | undefined)
    : (apiResponse.l1_result as Record<string, unknown> | undefined)

  // L3 결과 추출
  const l3Result = isFullResponse
    ? (dataField?.l3_result as Record<string, unknown> | undefined)
    : (apiResponse.l3_result as Record<string, unknown> | undefined)

  // 섹션 추출 (calculate-full 전용) - data.sections
  const apiSections = isFullResponse
    ? (dataField?.sections as Array<{ title: string; content: string; section_type?: string; summary?: string }> | undefined)
    : undefined

  // 사주 데이터 변환
  let sajuData: SajuData | null = null

  if (l1Result?.saju && l1Result?.daeun) {
    sajuData = {
      saju: l1Result.saju as SajuData['saju'],
      daeun: l1Result.daeun as SajuData['daeun'],
      daeun_start_age: (l1Result.daeun_start_age as number) || 0,
      daeun_direction: (l1Result.daeun_direction as string) || '순행',
    }
  }

  // 섹션 생성 (ReportSection에서 렌더링)
  const sections: ReportDetail['sections'] = []

  // API 섹션이 있으면 우선 사용 (calculate-full 응답)
  if (apiSections && apiSections.length > 0) {
    apiSections.forEach((section, index) => {
      sections.push({
        id: `api-section-${index}`,
        title: section.title,
        content: section.content || section.summary || '',
        order: index,
        category_id: null,
      })
    })
  }

  // 신강약/용신 섹션
  if (l3Result?.strength || l3Result?.yongshin) {
    let content = ''

    if (l3Result.strength) {
      const strength = l3Result.strength as Record<string, unknown>
      content += `## 신강약 분석\n\n`
      content += `- **판정**: ${strength.level || '중화'}\n`
      const score = strength.strength_score as number | undefined
      if (score !== undefined) {
        content += `- **강도 점수**: ${(score * 100).toFixed(0)}%\n\n`
      }
    }

    if (l3Result.yongshin) {
      const yongshin = l3Result.yongshin as Record<string, unknown>
      content += `## 용신 분석\n\n`
      content += `- **용신 (有利)**: ${yongshin.yongshin || '-'}\n`
      content += `- **기신 (不利)**: ${yongshin.gishin || '-'}\n`
      if (yongshin.reason) {
        content += `\n**판단 근거**: ${yongshin.reason}\n`
      }
    }

    sections.push({
      id: 'strength-yongshin',
      title: '신강약 및 용신',
      content,
      order: sections.length,
      category_id: null,
    })
  }

  // LLM 추론 결과 섹션
  if (l3Result?.llm_reasoning) {
    sections.push({
      id: 'llm-analysis',
      title: 'AI 상세 분석',
      content: typeof l3Result.llm_reasoning === 'string'
        ? l3Result.llm_reasoning
        : JSON.stringify(l3Result.llm_reasoning, null, 2),
      order: sections.length,
      category_id: null,
    })
  }

  return {
    id: 'preview',
    user_id: 'admin',
    customer_info_id: 'preview',
    category_id: 'preview',
    payment_id: 'preview',
    order_id: 'preview',
    amount: 0,
    product_name: '미리보기',
    status: 'completed' as ReportStatus,
    created_at: now,
    updated_at: now,
    completed_at: now,
    reopen_until: null,
    customer_info: customerInfo,
    category: category,
    sections: sections,
    saju_data: sajuData,
    topic_recommendations: null,
  }
}
