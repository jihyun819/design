'use client'

import { useState, useMemo, useCallback } from 'react'
import type { ReportDetail } from '@/types/report'
import { SIJU_DATA } from '@/constants/preview-report'
import { convertToReportDetail } from '@/utils/preview-report'
import { convertSaju, convertDaeunList, calculateAge } from '@/components/saju'

export interface UsePreviewApiProps {
  name: string
  gender: 'male' | 'female'
  birthYear: string
  birthMonth: string
  birthDay: string
  selectedSiju: number | null
  isLunar: boolean
  useFullAnalysis: boolean
}

export interface UsePreviewApiReturn {
  loading: boolean
  error: string | null
  rawApiResponse: Record<string, unknown> | null
  report: ReportDetail | null
  sajuDisplayData: ReturnType<typeof convertSaju> | null
  daeunDisplayData: ReturnType<typeof convertDaeunList> | null
  sections: ReportDetail['sections']
  hasSections: boolean
  generateReport: () => Promise<void>
  clearResponse: () => void
}

const BACKEND_URL = process.env.NEXT_PUBLIC_FASTAPI_URL || 'http://localhost:8000'

export function usePreviewApi(props: UsePreviewApiProps): UsePreviewApiReturn {
  const { name, gender, birthYear, birthMonth, birthDay, selectedSiju, isLunar, useFullAnalysis } = props

  const [loading, setLoading] = useState(false)
  const [rawApiResponse, setRawApiResponse] = useState<Record<string, unknown> | null>(null)
  const [error, setError] = useState<string | null>(null)

  // API 응답을 ReportDetail로 변환
  const report = useMemo<ReportDetail | null>(() => {
    if (!rawApiResponse || selectedSiju === null) return null
    return convertToReportDetail(rawApiResponse, {
      name,
      birthYear,
      birthMonth,
      birthDay,
      selectedSiju,
      gender,
      isLunar,
    })
  }, [rawApiResponse, name, birthYear, birthMonth, birthDay, selectedSiju, gender, isLunar])

  // 사주 데이터 변환
  const sajuDisplayData = useMemo(() => {
    if (!report?.saju_data?.saju) return null
    return convertSaju(report.saju_data.saju)
  }, [report?.saju_data?.saju])

  // 대운 데이터 변환
  const daeunDisplayData = useMemo(() => {
    if (!report?.saju_data?.daeun || !report.customer_info?.birth_date) return null
    const currentAge = calculateAge(report.customer_info.birth_date)
    return convertDaeunList(report.saju_data.daeun, currentAge)
  }, [report?.saju_data?.daeun, report?.customer_info?.birth_date])

  const sections = report?.sections ?? []
  const hasSections = sections.length > 0

  const generateReport = useCallback(async () => {
    if (!name || !birthYear || !birthMonth || !birthDay || selectedSiju === null) {
      setError('모든 필드를 입력해주세요.')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const apiPayload = {
        name,
        birth_date: `${birthYear}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`,
        birth_time: SIJU_DATA[selectedSiju].midTime,
        is_lunar: isLunar,
        gender,
      }

      const endpoint = useFullAnalysis
        ? `${BACKEND_URL}/api/saju/calculate-full`
        : `${BACKEND_URL}/api/saju/calculate`

      const sajuResponse = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload)
      })

      if (!sajuResponse.ok) {
        const errorData = await sajuResponse.json().catch(() => ({}))
        throw new Error(errorData.detail || `사주 계산 실패: ${sajuResponse.status}`)
      }

      const sajuData = await sajuResponse.json()
      setRawApiResponse(sajuData)
    } catch (err) {
      setError(err instanceof Error ? err.message : '알 수 없는 오류')
      console.error('Report generation error:', err)
    } finally {
      setLoading(false)
    }
  }, [name, gender, birthYear, birthMonth, birthDay, selectedSiju, isLunar, useFullAnalysis])

  const clearResponse = useCallback(() => {
    setRawApiResponse(null)
    setError(null)
  }, [])

  return {
    loading,
    error,
    rawApiResponse,
    report,
    sajuDisplayData,
    daeunDisplayData,
    sections,
    hasSections,
    generateReport,
    clearResponse,
  }
}
