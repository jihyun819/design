'use client'

import { useState, useCallback } from 'react'
import { PRESETS, DEFAULT_FORM_VALUES } from '@/constants/preview-report'

export interface PreviewFormState {
  name: string
  gender: 'male' | 'female'
  birthYear: string
  birthMonth: string
  birthDay: string
  selectedSiju: number | null
  isLunar: boolean
  useFullAnalysis: boolean
}

export interface UsePreviewFormReturn {
  formState: PreviewFormState
  setName: (value: string) => void
  setGender: (value: 'male' | 'female') => void
  setBirthYear: (value: string) => void
  setBirthMonth: (value: string) => void
  setBirthDay: (value: string) => void
  setSelectedSiju: (value: number | null) => void
  setIsLunar: (value: boolean) => void
  setUseFullAnalysis: (value: boolean) => void
  loadPreset: (index: number) => void
  handleNumericInput: (value: string, setter: (v: string) => void, maxLength: number) => void
  isValid: boolean
  resetOnPresetLoad: () => void
}

export function usePreviewForm(onPresetLoad?: () => void): UsePreviewFormReturn {
  const [name, setName] = useState(DEFAULT_FORM_VALUES.name)
  const [gender, setGender] = useState<'male' | 'female'>(DEFAULT_FORM_VALUES.gender)
  const [birthYear, setBirthYear] = useState(DEFAULT_FORM_VALUES.birthYear)
  const [birthMonth, setBirthMonth] = useState(DEFAULT_FORM_VALUES.birthMonth)
  const [birthDay, setBirthDay] = useState(DEFAULT_FORM_VALUES.birthDay)
  const [selectedSiju, setSelectedSiju] = useState<number | null>(DEFAULT_FORM_VALUES.selectedSiju)
  const [isLunar, setIsLunar] = useState(DEFAULT_FORM_VALUES.isLunar)
  const [useFullAnalysis, setUseFullAnalysis] = useState(DEFAULT_FORM_VALUES.useFullAnalysis)

  const loadPreset = useCallback((index: number) => {
    const preset = PRESETS[index]
    setName(preset.name)
    setGender(preset.gender)
    setBirthYear(preset.year)
    setBirthMonth(preset.month)
    setBirthDay(preset.day)
    setSelectedSiju(preset.siju)
    setIsLunar(preset.isLunar)
    onPresetLoad?.()
  }, [onPresetLoad])

  const handleNumericInput = useCallback((value: string, setter: (v: string) => void, maxLength: number) => {
    const cleaned = value.replace(/\D/g, '').slice(0, maxLength)
    setter(cleaned)
  }, [])

  const isValid = Boolean(name && birthYear && birthMonth && birthDay && selectedSiju !== null)

  const resetOnPresetLoad = useCallback(() => {
    // 프리셋 로드 시 API 응답/에러 초기화를 위한 콜백
  }, [])

  const formState: PreviewFormState = {
    name,
    gender,
    birthYear,
    birthMonth,
    birthDay,
    selectedSiju,
    isLunar,
    useFullAnalysis,
  }

  return {
    formState,
    setName,
    setGender,
    setBirthYear,
    setBirthMonth,
    setBirthDay,
    setSelectedSiju,
    setIsLunar,
    setUseFullAnalysis,
    loadPreset,
    handleNumericInput,
    isValid,
    resetOnPresetLoad,
  }
}
