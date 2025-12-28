// 사주 정보 입력 폼 타입 정의

export interface UserInfoFormData {
  name: string
  phone: string
  birthDate: string // YYYY-MM-DD
  birthTime: string // HH:mm
  isLunar: boolean
  gender: 'male' | 'female'
}

export interface ReportSubmitRequest {
  orderId: string
  userInfo: UserInfoFormData
  customAnswers?: CustomAnswer[]
}

export interface CustomAnswer {
  questionId: string
  answer: string | number
}

export interface ReportSubmitResponse {
  success: boolean
  message?: string
  reportId?: string
}

// DB 스키마와 매칭되는 타입
export interface CustomerInfo {
  id: string
  user_id: string
  payment_id: string
  name: string
  phone: string
  birth_date: string
  birth_time: string
  is_lunar: boolean
  gender: 'male' | 'female'
  created_at: string
}

export interface Report {
  id: string
  user_id: string
  customer_info_id: string
  category_id: string | null
  status: 'pending' | 'processing' | 'completed' | 'failed'
  error_message?: string
  created_at: string
  updated_at: string
  completed_at?: string
  reopen_until?: string
}
