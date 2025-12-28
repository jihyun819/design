/**
 * Saju Data Conversion Utilities
 * 백엔드 API 응답을 프론트엔드 컴포넌트용 타입으로 변환
 */

import type { Ohang, PillarData, SajuPillars, DaeunItem } from './types'

// =============================================================================
// 백엔드 API 응답 타입 (backend/app/models/saju.py 기준)
// =============================================================================

/** 백엔드 PillarOutput */
export interface ApiPillarOutput {
  gan: string        // 천간 한글 (예: "갑")
  ji: string         // 지지 한글 (예: "자")
  ganji: string      // 간지 조합 (예: "갑자")
  ganji_hanja?: string // 간지 한자 (예: "甲子")
}

/** 백엔드 SajuOutput */
export interface ApiSajuOutput {
  year_pillar: ApiPillarOutput
  month_pillar: ApiPillarOutput
  day_pillar: ApiPillarOutput
  hour_pillar: ApiPillarOutput
}

/** 백엔드 DaeunOutput */
export interface ApiDaeunOutput {
  ganji: string      // 대운 간지 (예: "을사")
  start_age: number  // 시작 나이
  end_age: number    // 종료 나이
  is_favorable: boolean
  summary: string
}

/** 백엔드 L1ResultOutput */
export interface ApiL1Result {
  saju: ApiSajuOutput
  daeun: ApiDaeunOutput[]
  daeun_start_age: number
  daeun_direction: string // "순행" | "역행"
}

// =============================================================================
// 천간/지지 매핑 상수
// =============================================================================

/** 천간 한글 → 한자 매핑 */
export const CHEONGAN_HANGUL_TO_HANJA: Record<string, string> = {
  갑: '甲', 을: '乙', 병: '丙', 정: '丁', 무: '戊',
  기: '己', 경: '庚', 신: '辛', 임: '壬', 계: '癸',
}

/** 천간 한자 → 한글 매핑 */
export const CHEONGAN_HANJA_TO_HANGUL: Record<string, string> = {
  甲: '갑', 乙: '을', 丙: '병', 丁: '정', 戊: '무',
  己: '기', 庚: '경', 辛: '신', 壬: '임', 癸: '계',
}

/** 지지 한글 → 한자 매핑 */
export const JIJI_HANGUL_TO_HANJA: Record<string, string> = {
  자: '子', 축: '丑', 인: '寅', 묘: '卯', 진: '辰', 사: '巳',
  오: '午', 미: '未', 신: '申', 유: '酉', 술: '戌', 해: '亥',
}

/** 지지 한자 → 한글 매핑 */
export const JIJI_HANJA_TO_HANGUL: Record<string, string> = {
  子: '자', 丑: '축', 寅: '인', 卯: '묘', 辰: '진', 巳: '사',
  午: '오', 未: '미', 申: '신', 酉: '유', 戌: '술', 亥: '해',
}

/** 천간 → 오행 매핑 */
export const CHEONGAN_TO_OHANG: Record<string, Ohang> = {
  // 한글
  갑: '목', 을: '목',
  병: '화', 정: '화',
  무: '토', 기: '토',
  경: '금', 신: '금',
  임: '수', 계: '수',
  // 한자
  甲: '목', 乙: '목',
  丙: '화', 丁: '화',
  戊: '토', 己: '토',
  庚: '금', 辛: '금',
  壬: '수', 癸: '수',
}

/** 지지 → 오행 매핑 */
export const JIJI_TO_OHANG: Record<string, Ohang> = {
  // 한글
  인: '목', 묘: '목',
  사: '화', 오: '화',
  진: '토', 술: '토', 축: '토', 미: '토',
  신: '금', 유: '금',
  해: '수', 자: '수',
  // 한자
  寅: '목', 卯: '목',
  巳: '화', 午: '화',
  辰: '토', 戌: '토', 丑: '토', 未: '토',
  申: '금', 酉: '금',
  亥: '수', 子: '수',
}

// =============================================================================
// 변환 함수
// =============================================================================

/**
 * 천간 한글을 CheonganData로 변환
 */
export function parseCheongan(hangul: string, sibshin?: string) {
  const hanja = CHEONGAN_HANGUL_TO_HANJA[hangul] || hangul
  const ohang = CHEONGAN_TO_OHANG[hangul] || CHEONGAN_TO_OHANG[hanja] || '토'

  return {
    hanja,
    hangul,
    ohang,
    sibshin,
  }
}

/**
 * 지지 한글을 JijiData로 변환
 */
export function parseJiji(hangul: string, sibshin?: string) {
  const hanja = JIJI_HANGUL_TO_HANJA[hangul] || hangul
  const ohang = JIJI_TO_OHANG[hangul] || JIJI_TO_OHANG[hanja] || '토'

  return {
    hanja,
    hangul,
    ohang,
    sibshin,
  }
}

/**
 * 백엔드 PillarOutput → 프론트엔드 PillarData 변환
 */
export function convertPillar(pillar: ApiPillarOutput): PillarData | null {
  try {
    if (!pillar?.gan || !pillar?.ji) {
      console.warn('Invalid pillar data:', pillar)
      return null
    }
    return {
      cheongan: parseCheongan(pillar.gan),
      jiji: parseJiji(pillar.ji),
    }
  } catch (error) {
    console.error('convertPillar error:', error)
    return null
  }
}

/**
 * 백엔드 SajuOutput → 프론트엔드 SajuPillars 변환
 */
export function convertSaju(saju: ApiSajuOutput): SajuPillars | null {
  try {
    if (!saju?.year_pillar || !saju?.month_pillar || !saju?.day_pillar || !saju?.hour_pillar) {
      console.warn('Invalid saju data structure:', saju)
      return null
    }

    const year = convertPillar(saju.year_pillar)
    const month = convertPillar(saju.month_pillar)
    const day = convertPillar(saju.day_pillar)
    const hour = convertPillar(saju.hour_pillar)

    // 하나라도 변환 실패 시 null 반환
    if (!year || !month || !day || !hour) {
      console.warn('Failed to convert one or more pillars')
      return null
    }

    return { year, month, day, hour }
  } catch (error) {
    console.error('convertSaju error:', error)
    return null
  }
}

/**
 * 간지 문자열에서 천간/지지 분리 (예: "갑자" → { gan: "갑", ji: "자" })
 */
export function splitGanji(ganji: string): { gan: string; ji: string } {
  if (ganji.length === 2) {
    return { gan: ganji[0], ji: ganji[1] }
  }
  // 한자인 경우
  if (ganji.length === 2 && /[\u4e00-\u9fff]/.test(ganji)) {
    return { gan: ganji[0], ji: ganji[1] }
  }
  // 기본값
  return { gan: ganji[0] || '', ji: ganji[1] || '' }
}

/**
 * 백엔드 DaeunOutput → 프론트엔드 DaeunItem 변환
 */
export function convertDaeun(daeun: ApiDaeunOutput, currentAge?: number): DaeunItem {
  const { gan, ji } = splitGanji(daeun.ganji)

  const ganHanja = CHEONGAN_HANGUL_TO_HANJA[gan] || gan
  const jiHanja = JIJI_HANGUL_TO_HANJA[ji] || ji

  return {
    startAge: daeun.start_age,
    cheongan: {
      hanja: ganHanja,
      ohang: CHEONGAN_TO_OHANG[gan] || CHEONGAN_TO_OHANG[ganHanja] || '토',
    },
    jiji: {
      hanja: jiHanja,
      ohang: JIJI_TO_OHANG[ji] || JIJI_TO_OHANG[jiHanja] || '토',
    },
    isCurrent: currentAge !== undefined
      ? currentAge >= daeun.start_age && currentAge < daeun.end_age
      : false,
  }
}

/**
 * 백엔드 대운 배열 → 프론트엔드 DaeunItem 배열 변환
 */
export function convertDaeunList(daeunList: ApiDaeunOutput[], currentAge?: number): DaeunItem[] | null {
  try {
    if (!Array.isArray(daeunList)) {
      console.warn('Invalid daeun list: not an array', daeunList)
      return null
    }
    return daeunList.map(d => convertDaeun(d, currentAge))
  } catch (error) {
    console.error('convertDaeunList error:', error)
    return null
  }
}

/**
 * 백엔드 L1Result → 프론트엔드 데이터 변환 (통합)
 */
export function convertL1Result(l1Result: ApiL1Result, currentAge?: number) {
  return {
    pillars: convertSaju(l1Result.saju),
    daeunList: convertDaeunList(l1Result.daeun, currentAge),
    daeunStartAge: l1Result.daeun_start_age,
    daeunDirection: l1Result.daeun_direction,
  }
}

// =============================================================================
// 헬퍼 함수
// =============================================================================

/**
 * 생년월일로 현재 나이 계산 (만 나이)
 */
export function calculateAge(birthDate: string | Date): number {
  const birth = typeof birthDate === 'string' ? new Date(birthDate) : birthDate
  const today = new Date()

  let age = today.getFullYear() - birth.getFullYear()
  const monthDiff = today.getMonth() - birth.getMonth()

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--
  }

  return age
}

/**
 * 오행 한글 → 영문 변환
 */
export function ohangToEnglish(ohang: Ohang): string {
  const map: Record<Ohang, string> = {
    목: 'wood',
    화: 'fire',
    토: 'earth',
    금: 'metal',
    수: 'water',
  }
  return map[ohang]
}

/**
 * 오행 영문 → 한글 변환
 */
export function englishToOhang(english: string): Ohang {
  const map: Record<string, Ohang> = {
    wood: '목',
    fire: '화',
    earth: '토',
    metal: '금',
    water: '수',
  }
  return map[english] || '토'
}
