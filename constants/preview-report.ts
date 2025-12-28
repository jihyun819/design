/**
 * Admin Report Preview 상수
 */

// 시진(時辰) 데이터 - UserInfoForm과 동일
export const SIJU_DATA = [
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
] as const

export type SijuDataItem = (typeof SIJU_DATA)[number]

// 빠른 프리셋
export const PRESETS = [
  { label: '남성 1988년생', name: '이도경', gender: 'male' as const, year: '1988', month: '08', day: '23', siju: 6, isLunar: false },
  { label: '여성 1989년생', name: '문지현', gender: 'female' as const, year: '1989', month: '08', day: '19', siju: 4, isLunar: false },
] as const

export type PresetItem = (typeof PRESETS)[number]

// 폼 초기값
export const DEFAULT_FORM_VALUES = {
  name: '테스트',
  gender: 'male' as const,
  birthYear: '1990',
  birthMonth: '05',
  birthDay: '15',
  selectedSiju: 6, // 午時
  isLunar: false,
  useFullAnalysis: false,
}
