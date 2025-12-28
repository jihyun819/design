/**
 * 보고서 섹션 이미지 매핑 설정
 *
 * 각 섹션에 표시할 이미지를 관리합니다.
 *
 * 사용 방법:
 * 1. 피그마에서 이미지를 export하여 public/images/report-sections/ 폴더에 저장
 * 2. 파일명 규칙: chapter-{번호}.png (예: chapter-1.png, chapter-2.png)
 * 3. 이 파일에서 섹션 순서(index) 또는 섹션 ID와 이미지를 매핑
 *
 * 이미지 추가:
 * - 새로운 섹션이 추가되면 아래 매핑에 추가
 * - 이미지가 없으면 undefined로 설정 (기본 아이콘만 표시)
 *
 * 보더 이미지:
 * - border_top.png: 섹션 콘텐츠 시작 부분 (연꽃 장식)
 * - border_bottom.png: 섹션 콘텐츠 끝 부분 (연꽃 장식)
 */

/**
 * 섹션 보더 이미지 경로
 */
export const SECTION_BORDER_IMAGES = {
  top: '/images/report-sections/borders/border_top.png',
  bottom: '/images/report-sections/borders/border_bottom.png',
}

/**
 * 섹션 순서(index) 기반 이미지 매핑
 * 보고서의 섹션들이 순서대로 표시될 때 사용
 */
export const SECTION_IMAGES_BY_INDEX: (string | undefined)[] = [
  '/images/report-sections/chapter-1.webp', // 첫 번째 섹션
  '/images/report-sections/chapter-2.webp', // 두 번째 섹션
  '/images/report-sections/chapter-3.webp', // 세 번째 섹션
  '/images/report-sections/chapter-4.webp', // 네 번째 섹션
  '/images/report-sections/chapter-5.webp', // 다섯 번째 섹션
  '/images/report-sections/chapter-6.webp', // 여섯 번째 섹션
  '/images/report-sections/chapter-7.webp', // 일곱 번째 섹션
  '/images/report-sections/chapter-8.webp', // 여덟 번째 섹션
  // 추가 섹션이 있으면 여기에 계속 추가
]

/**
 * 섹션 ID 기반 이미지 매핑 (선택적)
 * 특정 섹션 ID에 고정된 이미지를 매핑하고 싶을 때 사용
 * 
 * 예시:
 * export const SECTION_IMAGES_BY_ID: Record<string, string> = {
 *   'saju_overview': '/images/report-sections/chapter-1.png',
 *   'wealth_path': '/images/report-sections/chapter-2.png',
 * }
 */
export const SECTION_IMAGES_BY_ID: Record<string, string> = {
  // 섹션 ID와 이미지 경로를 매핑
  // 예: 'saju_overview': '/images/report-sections/chapter-1.png',
}

/**
 * 섹션 제목 키워드 기반 이미지 매핑 (선택적)
 * 제목에 특정 키워드가 포함된 경우 이미지 매핑
 */
export const SECTION_IMAGES_BY_TITLE_KEYWORD: Record<string, string> = {
  // 키워드와 이미지 경로를 매핑
  // 예: '재물': '/images/report-sections/chapter-2.png',
  //     '직업': '/images/report-sections/chapter-3.png',
}

/**
 * 섹션에 표시할 이미지 경로를 가져옵니다.
 * 
 * 우선순위:
 * 1. SECTION_IMAGES_BY_ID (섹션 ID 매핑)
 * 2. SECTION_IMAGES_BY_TITLE_KEYWORD (제목 키워드 매핑)
 * 3. SECTION_IMAGES_BY_INDEX (순서 기반 매핑)
 * 
 * @param sectionId 섹션 ID
 * @param sectionTitle 섹션 제목
 * @param index 섹션 순서 (0부터 시작)
 * @returns 이미지 경로 또는 undefined
 */
export function getSectionImage(
  sectionId: string,
  sectionTitle: string,
  index: number
): string | undefined {
  // 1. ID 기반 매핑 확인
  if (SECTION_IMAGES_BY_ID[sectionId]) {
    return SECTION_IMAGES_BY_ID[sectionId]
  }

  // 2. 제목 키워드 기반 매핑 확인
  const titleLower = sectionTitle.toLowerCase()
  for (const [keyword, imagePath] of Object.entries(SECTION_IMAGES_BY_TITLE_KEYWORD)) {
    if (titleLower.includes(keyword.toLowerCase())) {
      return imagePath
    }
  }

  // 3. 순서 기반 매핑
  if (index < SECTION_IMAGES_BY_INDEX.length) {
    return SECTION_IMAGES_BY_INDEX[index]
  }

  // 이미지 없음
  return undefined
}

