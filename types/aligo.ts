/**
 * 알리고 카카오 알림톡 API 타입 정의
 * API 문서: https://smartsms.aligo.in/alimapi.html
 */

// 알리고 API 기본 응답 타입
export interface AligoResponse<T = unknown> {
  code: number // 0: 성공, 음수: 실패
  message: string
  data?: T
}

// 알림톡 전송 요청 파라미터
export interface AlimtalkSendRequest {
  apikey: string // API 키
  userid: string // 사용자 ID
  senderkey: string // 발신프로필 키 (카카오 채널)
  tpl_code: string // 템플릿 코드
  sender: string // 발신자 연락처
  receiver_1: string // 수신자 번호
  subject_1: string // 제목
  message_1: string // 내용
  button_1?: string // 버튼 정보 (JSON)
  emtitle_1?: string // 부가정보 제목
  failover?: 'Y' | 'N' // 발송 실패시 SMS 전환 여부
  fsubject_1?: string // SMS 제목 (failover 시)
  fmessage_1?: string // SMS 내용 (failover 시)
}

// 알림톡 전송 응답 데이터
export interface AlimtalkSendResponseData {
  success_cnt: number // 성공 건수
  error_cnt: number // 실패 건수
  mid: string // 메시지 ID
}

// 템플릿 목록 조회 요청
export interface TemplateListRequest {
  apikey: string
  userid: string
  senderkey: string
  tpl_code?: string // 특정 템플릿 조회
  status?: 'REG' | 'REQ' | 'APR' | 'REJ' // 템플릿 상태
}

// 템플릿 정보
export interface Template {
  tpl_code: string // 템플릿 코드
  tpl_name: string // 템플릿 이름
  tpl_content: string // 템플릿 내용
  status: 'REG' | 'REQ' | 'APR' | 'REJ' // REG:등록, REQ:검수요청, APR:승인, REJ:반려
  category: string // 카테고리
  created_at: string // 생성일시
  updated_at: string // 수정일시
}

// 템플릿 목록 응답
export interface TemplateListResponseData {
  list: Template[]
  total_cnt: number
}

// 전송내역 조회 요청
export interface HistoryListRequest {
  apikey: string
  userid: string
  page?: number // 페이지 번호
  page_size?: number // 페이지당 개수
  start_date?: string // 조회 시작일 (YYYYMMDD)
  end_date?: string // 조회 종료일 (YYYYMMDD)
}

// 전송내역 상세
export interface SendHistory {
  mid: string // 메시지 ID
  receiver: string // 수신자
  sender: string // 발신자
  subject: string // 제목
  message: string // 내용
  tpl_code: string // 템플릿 코드
  send_time: string // 발송시간
  result_code: string // 결과코드
  result_message: string // 결과메시지
}

// 전송내역 응답
export interface HistoryListResponseData {
  list: SendHistory[]
  total_cnt: number
  page: number
  page_size: number
}

// 알림톡 전송을 위한 헬퍼 타입
export interface AlimtalkMessage {
  receiver: string // 수신자 전화번호 (010-1234-5678 또는 01012345678)
  subject: string // 제목
  message: string // 내용 (템플릿과 일치해야 함)
  button?: {
    name: string
    type: 'WL' | 'AL' | 'DS' | 'BK' | 'MD' // WL:웹링크, AL:앱링크, DS:배송조회, BK:봇키워드, MD:메시지전달
    url_mobile?: string
    url_pc?: string
  }[]
}

// 환경변수 타입
export interface AligoConfig {
  apiKey: string
  userId: string
  sender: string
  senderKey: string
}
