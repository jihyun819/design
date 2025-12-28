'use client'

import { useState } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui-base/radio-group'
import { Card } from '@/components/ui-base/card'
import { UserInfoFormData, CustomAnswer } from '@/types/form'
import { CustomQuestion } from '@/types/admin'
import OptionalQuestions from './OptionalQuestions'

interface UserInfoFormProps {
  orderId: string
  onSubmit: (data: UserInfoFormData, customAnswers: CustomAnswer[]) => Promise<void>
  isSubmitting?: boolean
  questions?: CustomQuestion[]
  isLoadingQuestions?: boolean
}

// 시진(時辰) 데이터
const SIJU_DATA = [
  { name: '子時(자시)', range: '23:30 ~ 01:30', midTime: '00:30' },
  { name: '丑時(축시)', range: '01:30 ~ 03:30', midTime: '02:30' },
  { name: '寅時(인시)', range: '03:30 ~ 05:30', midTime: '04:30' },
  { name: '卯時(묘시)', range: '05:30 ~ 07:30', midTime: '06:30' },
  { name: '辰時(진시)', range: '07:30 ~ 09:30', midTime: '08:30' },
  { name: '巳時(사시)', range: '09:30 ~ 11:30', midTime: '10:30' },
  { name: '午時(오시)', range: '11:30 ~ 13:30', midTime: '12:30' },
  { name: '未時(미시)', range: '13:30 ~ 15:30', midTime: '14:30' },
  { name: '申時(신시)', range: '15:30 ~ 17:30', midTime: '16:30' },
  { name: '酉時(유시)', range: '17:30 ~ 19:30', midTime: '18:30' },
  { name: '戌時(술시)', range: '19:30 ~ 21:30', midTime: '20:30' },
  { name: '亥時(해시)', range: '21:30 ~ 23:30', midTime: '22:30' },
]

export default function UserInfoForm({
  orderId,
  onSubmit,
  isSubmitting = false,
  questions = [],
  isLoadingQuestions = false
}: UserInfoFormProps) {
  // 분리된 생년월일 상태
  const [birthYear, setBirthYear] = useState('')
  const [birthMonth, setBirthMonth] = useState('')
  const [birthDay, setBirthDay] = useState('')

  // 시진 선택 상태
  const [selectedSiju, setSelectedSiju] = useState<number | null>(null)

  const [formData, setFormData] = useState<UserInfoFormData>({
    name: '',
    phone: '',
    birthDate: '',
    birthTime: '',
    isLunar: false,
    gender: 'male',
  })

  const [customAnswers, setCustomAnswers] = useState<CustomAnswer[]>([])
  const [errors, setErrors] = useState<Partial<Record<keyof UserInfoFormData | 'birthYear' | 'birthMonth' | 'birthDay', string>>>({})

  // 생년월일 유효성 검사
  const validateBirthDate = (): { isValid: boolean; birthDate: string; errors: Record<string, string> } => {
    const newErrors: Record<string, string> = {}

    // 년도 검증
    if (!birthYear.trim()) {
      newErrors.birthYear = '년도를 입력해주세요.'
    } else {
      const year = parseInt(birthYear, 10)
      if (isNaN(year) || year < 1900 || year > new Date().getFullYear()) {
        newErrors.birthYear = '1900~현재 사이의 년도를 입력해주세요.'
      }
    }

    // 월 검증
    if (!birthMonth.trim()) {
      newErrors.birthMonth = '월을 입력해주세요.'
    } else {
      const month = parseInt(birthMonth, 10)
      if (isNaN(month) || month < 1 || month > 12) {
        newErrors.birthMonth = '1~12 사이의 월을 입력해주세요.'
      }
    }

    // 일 검증
    if (!birthDay.trim()) {
      newErrors.birthDay = '일을 입력해주세요.'
    } else {
      const day = parseInt(birthDay, 10)
      const month = parseInt(birthMonth, 10)
      const year = parseInt(birthYear, 10)

      if (isNaN(day) || day < 1 || day > 31) {
        newErrors.birthDay = '1~31 사이의 일을 입력해주세요.'
      } else if (!isNaN(month) && !isNaN(year)) {
        // 해당 월의 최대 일수 검증
        const maxDays = new Date(year, month, 0).getDate()
        if (day > maxDays) {
          newErrors.birthDay = `${month}월은 최대 ${maxDays}일까지입니다.`
        }
      }
    }

    // 미래 날짜 검증
    if (!newErrors.birthYear && !newErrors.birthMonth && !newErrors.birthDay) {
      const date = new Date(
        parseInt(birthYear, 10),
        parseInt(birthMonth, 10) - 1,
        parseInt(birthDay, 10)
      )
      if (date > new Date()) {
        newErrors.birthDate = '미래 날짜는 입력할 수 없습니다.'
      }
    }

    const isValid = Object.keys(newErrors).length === 0
    const birthDate = isValid
      ? `${birthYear.padStart(4, '0')}-${birthMonth.padStart(2, '0')}-${birthDay.padStart(2, '0')}`
      : ''

    return { isValid, birthDate, errors: newErrors }
  }

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof UserInfoFormData | 'birthYear' | 'birthMonth' | 'birthDay', string>> = {}

    // 이름 검증
    if (!formData.name.trim()) {
      newErrors.name = '이름을 입력해주세요.'
    } else if (formData.name.trim().length < 2) {
      newErrors.name = '이름은 2자 이상이어야 합니다.'
    }

    // 전화번호 검증 (숫자만, 10-11자리)
    const phoneRegex = /^010\d{7,8}$/
    if (!formData.phone.trim()) {
      newErrors.phone = '전화번호를 입력해주세요.'
    } else if (!phoneRegex.test(formData.phone.replace(/-/g, ''))) {
      newErrors.phone = '올바른 전화번호 형식이 아닙니다. (예: 01012345678)'
    }

    // 생년월일 검증
    const birthDateValidation = validateBirthDate()
    if (!birthDateValidation.isValid) {
      Object.assign(newErrors, birthDateValidation.errors)
    }

    // 출생시간 검증 (시진 선택)
    if (!formData.birthTime) {
      newErrors.birthTime = '시진을 선택해주세요.'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    // 생년월일 조합
    const birthDateValidation = validateBirthDate()

    // 전화번호에서 하이픈 제거
    const cleanedData = {
      ...formData,
      phone: formData.phone.replace(/-/g, ''),
      birthDate: birthDateValidation.birthDate,
    }

    await onSubmit(cleanedData, customAnswers)
  }

  // 선택 질문 답변 변경 핸들러
  const handleAnswerChange = (questionId: string, answer: string | number) => {
    setCustomAnswers(prev => {
      const existing = prev.find(a => a.questionId === questionId)
      if (existing) {
        return prev.map(a =>
          a.questionId === questionId ? { ...a, answer } : a
        )
      }
      return [...prev, { questionId, answer }]
    })
  }

  const handlePhoneChange = (value: string) => {
    // 숫자만 입력 가능
    const cleaned = value.replace(/\D/g, '')
    setFormData({ ...formData, phone: cleaned })
  }

  // 숫자만 입력 허용 핸들러
  const handleNumericInput = (
    value: string,
    setter: (value: string) => void,
    maxLength: number
  ) => {
    const cleaned = value.replace(/\D/g, '').slice(0, maxLength)
    setter(cleaned)
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-[#C5A572]/20 via-[#D4B896]/30 to-[#C5A572]/20 blur-xl rounded-3xl" />
        <div className="relative bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-6">
          <div className="h-[2px] absolute top-0 left-0 right-0 bg-gradient-to-r from-transparent via-[#C5A572] to-transparent rounded-t-2xl" />
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-[#F5EFE6] mb-2 font-serif-heading">사주 정보 입력</h2>
          <p className="text-[#9B9BAB] text-sm">
            정확한 사주 풀이를 위해 정보를 입력해주세요.
          </p>
        </div>

        {/* 이름 */}
        <div className="space-y-2">
          <Label htmlFor="name" variant="dark" className="text-base">
            이름 <span className="text-[#D4B896]">*</span>
          </Label>
          <Input
            id="name"
            type="text"
            variant="dark"
            placeholder="홍길동"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className={errors.name ? 'border-red-500' : ''}
            disabled={isSubmitting}
            aria-required="true"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? 'name-error' : undefined}
          />
          {errors.name && <p id="name-error" className="text-red-400 text-sm" role="alert">{errors.name}</p>}
        </div>

        {/* 전화번호 */}
        <div className="space-y-2">
          <Label htmlFor="phone" variant="dark" className="text-base">
            전화번호 <span className="text-[#D4B896]">*</span>
          </Label>
          <Input
            id="phone"
            type="tel"
            variant="dark"
            placeholder="01012345678 (숫자만 입력)"
            value={formData.phone}
            onChange={(e) => handlePhoneChange(e.target.value)}
            className={errors.phone ? 'border-red-500' : ''}
            disabled={isSubmitting}
            maxLength={11}
            aria-required="true"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? 'phone-error' : 'phone-hint'}
          />
          {errors.phone && <p id="phone-error" className="text-red-400 text-sm" role="alert">{errors.phone}</p>}
          <p id="phone-hint" className="text-xs text-[#9B9BAB]">결과 안내 SMS를 받을 번호입니다.</p>
        </div>

        {/* 성별 */}
        <div className="space-y-2">
          <Label variant="dark" className="text-base font-medium">
            성별 <span className="text-[#D4B896]">*</span>
          </Label>
          <RadioGroup
            value={formData.gender}
            onValueChange={(value) => setFormData({ ...formData, gender: value as 'male' | 'female' })}
            disabled={isSubmitting}
            className="flex gap-4"
            aria-required="true"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="male" id="male" />
              <Label htmlFor="male" variant="dark" className="font-normal cursor-pointer">남성</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="female" id="female" />
              <Label htmlFor="female" variant="dark" className="font-normal cursor-pointer">여성</Label>
            </div>
          </RadioGroup>
        </div>

        {/* 생년월일 + 시진 - 통합 입력 필드 */}
        <div className="space-y-2">
          <Label variant="dark" className="text-base font-medium">
            생년월일 및 출생시간 <span className="text-[#D4B896]">*</span>
          </Label>
          <div className="flex gap-2 items-center flex-wrap">
            {/* 년도 */}
            <div className="w-[72px]">
              <Input
                id="birthYear"
                type="text"
                inputMode="numeric"
                variant="dark"
                placeholder="1990"
                value={birthYear}
                onChange={(e) => handleNumericInput(e.target.value, setBirthYear, 4)}
                className={`text-center ${errors.birthYear ? 'border-red-500' : ''}`}
                disabled={isSubmitting}
                maxLength={4}
                aria-required="true"
                aria-invalid={!!errors.birthYear}
              />
              <p className="text-xs text-[#9B9BAB] text-center mt-1">년</p>
            </div>
            <span className="text-[#9B9BAB] text-lg">-</span>
            {/* 월 */}
            <div className="w-14">
              <Input
                id="birthMonth"
                type="text"
                inputMode="numeric"
                variant="dark"
                placeholder="01"
                value={birthMonth}
                onChange={(e) => handleNumericInput(e.target.value, setBirthMonth, 2)}
                className={`text-center ${errors.birthMonth ? 'border-red-500' : ''}`}
                disabled={isSubmitting}
                maxLength={2}
                aria-required="true"
                aria-invalid={!!errors.birthMonth}
              />
              <p className="text-xs text-[#9B9BAB] text-center mt-1">월</p>
            </div>
            <span className="text-[#9B9BAB] text-lg">-</span>
            {/* 일 */}
            <div className="w-14">
              <Input
                id="birthDay"
                type="text"
                inputMode="numeric"
                variant="dark"
                placeholder="15"
                value={birthDay}
                onChange={(e) => handleNumericInput(e.target.value, setBirthDay, 2)}
                className={`text-center ${errors.birthDay ? 'border-red-500' : ''}`}
                disabled={isSubmitting}
                maxLength={2}
                aria-required="true"
                aria-invalid={!!errors.birthDay}
              />
              <p className="text-xs text-[#9B9BAB] text-center mt-1">일</p>
            </div>
            {/* 시진 선택 */}
            <div className="flex-1 min-w-[140px]">
              <select
                id="birthSiju"
                value={selectedSiju ?? ''}
                onChange={(e) => {
                  const index = e.target.value === '' ? null : parseInt(e.target.value, 10)
                  setSelectedSiju(index)
                  if (index !== null) {
                    setFormData({ ...formData, birthTime: SIJU_DATA[index].midTime })
                  } else {
                    setFormData({ ...formData, birthTime: '' })
                  }
                }}
                className={`w-full h-10 px-3 rounded-md bg-[#0F0F1A]/60 border border-[#C5A572]/30 text-[#F5EFE6] focus:border-[#C5A572] focus:outline-none focus:ring-1 focus:ring-[#C5A572] ${errors.birthTime ? 'border-red-500' : ''}`}
                disabled={isSubmitting}
                aria-required="true"
                aria-invalid={!!errors.birthTime}
              >
                <option value="" className="bg-[#1A1A2E] text-[#9B9BAB]">시진 선택</option>
                {SIJU_DATA.map((siju, index) => (
                  <option key={index} value={index} className="bg-[#1A1A2E] text-[#F5EFE6]">
                    {siju.name} ({siju.range})
                  </option>
                ))}
              </select>
              <p className="text-xs text-[#9B9BAB] text-center mt-1">시진</p>
            </div>
          </div>
          {/* 선택된 시진 정보 표시 */}
          {selectedSiju !== null && (
            <p className="text-sm text-[#D4B896]">
              {SIJU_DATA[selectedSiju].name} ({SIJU_DATA[selectedSiju].range})
            </p>
          )}
          {/* 에러 메시지 */}
          {(errors.birthYear || errors.birthMonth || errors.birthDay || errors.birthDate || errors.birthTime) && (
            <p className="text-red-400 text-sm" role="alert">
              {errors.birthYear || errors.birthMonth || errors.birthDay || errors.birthDate || errors.birthTime}
            </p>
          )}
        </div>

        {/* 양력/음력 */}
        <div className="space-y-2">
          <Label variant="dark" className="text-base font-medium">
            생년월일 구분 <span className="text-[#D4B896]">*</span>
          </Label>
          <RadioGroup
            value={formData.isLunar ? 'lunar' : 'solar'}
            onValueChange={(value) => setFormData({ ...formData, isLunar: value === 'lunar' })}
            disabled={isSubmitting}
            className="flex gap-4"
            aria-required="true"
            aria-describedby="lunar-hint"
          >
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="solar" id="solar" />
              <Label htmlFor="solar" variant="dark" className="font-normal cursor-pointer">양력</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="lunar" id="lunar" />
              <Label htmlFor="lunar" variant="dark" className="font-normal cursor-pointer">음력</Label>
            </div>
          </RadioGroup>
          <p id="lunar-hint" className="text-xs text-[#9B9BAB]">
            생년월일이 양력인지 음력인지 선택해주세요.
          </p>
        </div>

        {/* 선택 질문 섹션 */}
        {!isLoadingQuestions && questions.length > 0 && (
          <div className="pt-4">
            <OptionalQuestions
              questions={questions}
              answers={customAnswers}
              onAnswerChange={handleAnswerChange}
              disabled={isSubmitting}
            />
          </div>
        )}

        {/* 질문 로딩 중 표시 */}
        {isLoadingQuestions && (
          <div className="py-4 text-center text-[#9B9BAB] text-sm">
            추가 질문을 불러오는 중...
          </div>
        )}

        {/* 디버그 정보 (개발 환경에서만) */}
        {process.env.NODE_ENV === 'development' && !isLoadingQuestions && questions.length === 0 && (
          <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg text-xs text-yellow-300">
            <p className="font-medium mb-1">⚠️ 개발자 정보: 선택 질문이 없습니다</p>
            <p>어드민에서 질문을 만들었다면:</p>
            <ul className="list-disc list-inside ml-2 mt-1 space-y-1">
              <li>질문의 'is_active'가 true로 설정되었는지 확인</li>
              <li>브라우저 콘솔에서 '[선택질문]' 로그 확인</li>
              <li>네트워크 탭에서 /api/questions 응답 확인</li>
            </ul>
          </div>
        )}

        {/* 제출 버튼 */}
        <button
          type="submit"
          className="w-full btn-gold py-4 text-lg font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              제출 중...
            </span>
          ) : (
            '제출하기'
          )}
        </button>

        {/* 안내 사항 */}
        <div className="bg-[#0F0F1A]/60 p-4 rounded-xl border border-[#C5A572]/20 text-sm space-y-2">
          <p className="font-medium text-[#D4B896]">안내사항</p>
          <ul className="list-disc list-inside space-y-1 text-xs text-[#9B9BAB]">
            <li>정보 제출 후 5분 이내에 보고서가 생성됩니다.</li>
            <li>생성 완료 시 SMS로 안내드립니다.</li>
            <li>보고서는 마이페이지에서 확인하실 수 있습니다.</li>
          </ul>
        </div>
      </form>
        </div>
      </div>
    </div>
  )
}
