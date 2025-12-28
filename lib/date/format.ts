// 날짜 포맷팅 유틸리티

/**
 * ISO 날짜 문자열을 한국어 형식으로 변환
 * @param dateString ISO 형식 날짜 문자열
 * @returns 2025년 12월 7일 형식
 */
export function formatKoreanDate(dateString: string): string {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = date.getMonth() + 1
  const day = date.getDate()

  return `${year}년 ${month}월 ${day}일`
}

/**
 * ISO 날짜 문자열을 간단한 형식으로 변환
 * @param dateString ISO 형식 날짜 문자열
 * @returns 2025.12.07 형식
 */
export function formatSimpleDate(dateString: string): string {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}.${month}.${day}`
}

/**
 * ISO 날짜 문자열을 시간 포함 형식으로 변환
 * @param dateString ISO 형식 날짜 문자열
 * @returns 2025.12.07 14:30 형식
 */
export function formatDateTime(dateString: string): string {
  const date = new Date(dateString)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')

  return `${year}.${month}.${day} ${hours}:${minutes}`
}

/**
 * 상대 시간 표시 (예: 5분 전, 3시간 전)
 * @param dateString ISO 형식 날짜 문자열
 * @returns 상대 시간 문자열
 */
export function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diff = now.getTime() - date.getTime()

  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (seconds < 60) {
    return '방금 전'
  } else if (minutes < 60) {
    return `${minutes}분 전`
  } else if (hours < 24) {
    return `${hours}시간 전`
  } else if (days < 30) {
    return `${days}일 전`
  } else if (months < 12) {
    return `${months}개월 전`
  } else {
    return `${years}년 전`
  }
}

/**
 * D-Day 계산 (남은 일수)
 * @param dateString 목표 날짜 ISO 문자열
 * @returns D-7, D-Day, D+3 등
 */
export function formatDDay(dateString: string): string {
  const targetDate = new Date(dateString)
  const today = new Date()

  // 시간을 0으로 설정하여 날짜만 비교
  targetDate.setHours(0, 0, 0, 0)
  today.setHours(0, 0, 0, 0)

  const diff = targetDate.getTime() - today.getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))

  if (days === 0) {
    return 'D-Day'
  } else if (days > 0) {
    return `D-${days}`
  } else {
    return `D+${Math.abs(days)}`
  }
}

/**
 * 기간 계산 (시작일부터 종료일까지)
 * @param startDate 시작일
 * @param endDate 종료일
 * @returns N일, N개월, N년 형식
 */
export function formatDuration(startDate: string, endDate: string): string {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diff = end.getTime() - start.getTime()

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const months = Math.floor(days / 30)
  const years = Math.floor(days / 365)

  if (years > 0) {
    return `${years}년`
  } else if (months > 0) {
    return `${months}개월`
  } else {
    return `${days}일`
  }
}
