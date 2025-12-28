/**
 * E2E 테스트 공통 Selector
 *
 * 재사용 가능한 selector 상수 정의
 */

export const SELECTORS = {
  // 공통 UI
  common: {
    pageTitle: 'h1',
    loadingSpinner: '.animate-spin',
    skeleton: '[class*="skeleton"], .animate-pulse',
    toastMessage: '[data-sonner-toast]',
    errorMessage: '[role="alert"], .text-red-400, .text-red-500',
    successMessage: '.text-green-400, .text-green-500',
    emptyState: 'text=없습니다',
  },

  // 버튼
  buttons: {
    submit: 'button[type="submit"]',
    cancel: 'button:has-text("취소")',
    confirm: 'button:has-text("확인")',
    loadMore: 'button:has-text("더 보기")',
    prev: 'button:has-text("이전")',
    next: 'button:has-text("다음")',
    close: 'button[aria-label="닫기"], button:has-text("닫기")',
  },

  // 기프티샵
  giftshop: {
    // 페이지
    pageContainer: '[class*="min-h-screen"]',
    pageTitle: 'h1:has-text("기프티콘")',
    balanceCard: 'text=보유 포인트',
    balanceValue: 'span:has-text("P")',
    historyButton: 'button:has-text("내역"), a:has-text("내역")',

    // 비로그인 상태
    loginPrompt: 'text=로그인이 필요해요',
    loginButton: 'button:has-text("로그인하고 기프티콘 받기")',
    lockIcon: '[class*="Lock"]',

    // 검색/필터
    searchInput: 'input[placeholder*="검색"]',
    categoryTabs: '[role="tablist"]',
    categoryTab: '[role="tab"]',
    productCount: 'text=개 상품',

    // 상품 목록
    productGrid: '.grid',
    productCard: '[class*="rounded-xl"][class*="border"]',
    productName: '[class*="line-clamp"]',
    productPrice: 'text=P',
    exchangeButton: 'button:has-text("교환하기")',
    insufficientButton: 'button:has-text("포인트 부족")',
    detailViewButton: 'text=상세보기',

    // 상세 모달
    detailModal: '[role="dialog"]',
    detailModalTitle: 'text=상품 상세 정보',
    detailProductName: 'h3',
    detailPointCost: 'text=필요 포인트',
    detailBalance: 'text=보유 포인트',
    detailExchangeButton: '[role="dialog"] button:has-text("교환하기")',
    detailCancelButton: '[role="dialog"] button:has-text("취소")',

    // 교환 다이얼로그
    exchangeDialog: '[role="dialog"]',
    exchangeTitle: 'text=기프티콘 교환',
    phoneInput: 'input[type="tel"], input#phone',
    confirmExchangeButton: 'button:has-text("교환하기"):not([disabled])',

    // 교환 내역
    historyPage: {
      title: 'h1:has-text("교환 내역")',
      refreshButton: 'button:has([class*="RefreshCw"])',
      statusFilter: '[role="combobox"]',
      totalCount: 'text=총',
      historyItem: '[class*="rounded-xl"]',
      resendButton: 'button:has-text("재발송")',
      pagination: {
        container: '[class*="flex justify-center"]',
        prevButton: 'button:has-text("이전")',
        nextButton: 'button:has-text("다음")',
        pageButton: 'button[variant="default"], button[variant="ghost"]',
      },
    },
  },

  // 리뷰
  reviews: {
    // 페이지
    pageContainer: '[class*="min-h-screen"]',
    pageTitle: 'h1:has-text("리뷰")',
    backButton: 'button:has-text("마이페이지로 돌아가기"), a:has([class*="ArrowLeft"])',

    // 탭 시스템
    tabsList: '[role="tablist"]',
    internalTab: '[role="tab"]:has-text("리뷰 작성")',
    externalTab: '[role="tab"]:has-text("블로그 리뷰")',
    listTab: '[role="tab"]:has-text("리뷰 목록")',
    tabContent: '[role="tabpanel"]',

    // 내부 리뷰 폼
    internal: {
      formTitle: 'h3:has-text("리뷰 작성")',
      starRating: '[class*="Star"]',
      starButton: 'button:has([class*="Star"])',
      ratingValue: 'text=/\\d+\\.0/',
      commentTextarea: 'textarea',
      characterCount: 'text=/\\d+ \\/ 500자/',
      submitButton: 'button:has-text("리뷰 제출하기")',
      submittingButton: 'button:has-text("제출 중")',
      successButton: 'button:has-text("제출 완료")',
      noReportMessage: 'text=보고서를 선택해주세요',
      mypageButton: 'button:has-text("마이페이지로 이동")',
    },

    // 외부 리뷰 폼
    external: {
      formTitle: 'h3:has-text("블로그 리뷰 등록")',
      guideButton: 'button:has-text("가이드"), button[aria-label="가이드 보기"]',
      pointsBenefit: 'text=포인트 혜택',
      maxPoints: 'text=최대 5,000 포인트',
      guideConfirmSection: 'text=리뷰 작성 필수 조건',
      guideConfirmButton: 'button:has-text("가이드 확인하기")',
      guideConfirmed: 'text=가이드 확인 완료',
      urlInput: 'input[type="url"], input#blogUrl',
      urlPlaceholder: 'input[placeholder*="blog.naver.com"]',
      supportedPlatforms: 'text=네이버 블로그, 티스토리',
      submitButton: 'button:has-text("제출하기")',
      disabledSubmitButton: 'button:has-text("먼저 가이드를 확인해주세요")',
      existingReviewCard: '[class*="rounded-xl"]:has(text=이미 제출됨)',
    },

    // 리뷰 가이드 모달
    guideModal: {
      container: '[role="dialog"]',
      title: 'text=블로그 리뷰 작성 가이드',
      tierList: 'text=등급',
      keywordList: 'text=키워드',
      confirmButton: 'button:has-text("확인했습니다")',
      closeButton: 'button[aria-label="닫기"]',
    },

    // 리뷰 목록
    list: {
      loadingState: 'text=리뷰를 불러오는 중',
      errorState: 'text=리뷰를 불러올 수 없습니다',
      retryButton: 'button:has-text("다시 시도")',
      reviewItem: '[class*="rounded-xl"]:has([class*="Star"])',
      reviewRating: '[class*="Star"]',
      reviewComment: '[class*="text-sm"]',
      reviewAuthor: '[class*="text-xs"]',
    },

    // 마이페이지 리뷰
    mypage: {
      pageTitle: 'h1:has-text("내 리뷰")',
      backLink: 'a:has-text("마이페이지")',
      totalCount: 'text=작성한 리뷰',
      statsGrid: '.grid-cols-3',
      pendingCount: 'text=심사중',
      approvedCount: 'text=승인',
      pointsEarned: 'text=적립 포인트',
      reportReviewCard: '[class*="rounded-xl"]:has([class*="FileText"])',
      internalReviewButton: 'text=내부 리뷰',
      externalReviewButton: 'text=블로그 리뷰',
      writeReviewButton: 'text=작성하기',
      completedBadge: 'text=완료',
      emptyState: 'text=구매한 보고서가 없습니다',
      purchaseButton: 'a:has-text("보고서 구매하기")',
    },
  },

  // 모달/다이얼로그
  modal: {
    overlay: '[data-state="open"][class*="fixed inset-0"]',
    content: '[role="dialog"]',
    header: '[class*="DialogHeader"]',
    title: '[class*="DialogTitle"]',
    description: '[class*="DialogDescription"]',
    footer: '[class*="DialogFooter"]',
    closeButton: 'button[aria-label="Close"], button:has([class*="X"])',
  },

  // 마이페이지
  mypage: {
    // 페이지
    pageContainer: '[class*="min-h-screen"]',
    profileIcon: '.rounded-full:has([class*="User"])',
    logoutButton: 'button:has-text("로그아웃")',
    loginPrompt: 'text=로그인이 필요합니다',
    loginButton: 'button:has-text("로그인하기")',

    // 포인트/기프티콘 카드
    pointsCard: 'a[href="/mypage/points"]',
    giftshopCard: 'a[href="/giftshop"]',
    pointsLabel: 'text=포인트',
    pointsValue: 'span:has-text("P")',

    // 보고서 섹션
    reportsSection: 'text=내 보고서',
    reportCard: '[class*="rounded-xl"]:has(text=보고서)',

    // 리뷰 현황
    reviewSection: 'text=리뷰 현황',
    pendingCount: 'text=심사중',
    approvedCount: 'text=승인',
    earnedPoints: 'text=적립 P',

    // 메뉴
    giftconHistoryLink: 'a[href="/mypage/giftcons"]',
    settingsLink: 'a[href="/mypage/settings"]',
    referralLink: 'a[href="/mypage/referral"]',

    // 탈퇴
    withdrawLink: 'text=회원 탈퇴',
  },

  // 친구 초대
  referral: {
    // 페이지
    pageTitle: 'h1:has-text("친구 초대")',
    backLink: 'a:has-text("마이페이지")',

    // 초대 코드
    codeLabel: 'text=내 초대 코드',
    codeValue: '.font-mono.font-bold',
    copyButton: 'button:has-text("링크 복사")',
    copiedButton: 'button:has-text("복사됨")',

    // 공유 버튼
    kakaoShareButton: 'button:has-text("카카오톡 공유")',
    shareButton: 'button:has-text("다른 앱 공유")',

    // 통계
    totalReferrals: 'text=총 초대',
    completedReferrals: 'text=구매 완료',
    earnedPoints: 'text=적립 포인트',

    // 혜택 안내
    discountInfo: 'text=3,000원 할인',
    pointsInfo: 'text=3,000P',
  },

  // 사주 정보 입력 폼
  form: {
    // 단계 표시기
    stepIndicator: {
      payment: 'text=결제',
      input: 'text=정보 입력',
      complete: 'text=완료',
    },

    // 로딩/에러 상태
    loadingScreen: 'text=확인 중',
    errorScreen: 'text=오류',
    homeButton: 'button:has-text("홈으로")',
    mypageButton: 'button:has-text("마이페이지")',

    // 폼 필드
    nameInput: 'input[name="name"], input#name',
    birthYearSelect: 'select[name="birthYear"], input[name="birthYear"]',
    birthMonthSelect: 'select[name="birthMonth"], input[name="birthMonth"]',
    birthDaySelect: 'select[name="birthDay"], input[name="birthDay"]',
    birthHourSelect: 'select[name="birthHour"]',
    genderMale: 'input[value="male"], button:has-text("남")',
    genderFemale: 'input[value="female"], button:has-text("여")',
    calendarSolar: 'input[value="solar"], button:has-text("양력")',
    calendarLunar: 'input[value="lunar"], button:has-text("음력")',

    // 제출
    submitButton: 'button[type="submit"], button:has-text("제출")',

    // 성공 모달
    successModal: {
      title: 'text=제출 완료',
      message: 'text=정보가 정상적으로 제출되었습니다',
      generatingMessage: 'text=보고서 생성 중',
      mypageButton: 'button:has-text("바로 이동하기")',
    },
  },
}

/**
 * 텍스트 기반 selector 생성 헬퍼
 */
export function textSelector(text: string): string {
  return `text=${text}`
}

/**
 * 부분 텍스트 매칭 selector 생성 헬퍼
 */
export function textContainsSelector(text: string): string {
  return `text=/${text}/`
}

/**
 * data-testid selector 생성 헬퍼
 */
export function testIdSelector(testId: string): string {
  return `[data-testid="${testId}"]`
}
