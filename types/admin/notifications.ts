/**
 * Notifications Types
 *
 * 알림 템플릿 관련 타입
 */

export type NotificationType = 'sms' | 'kakao'

export interface NotificationTemplate {
  id: string
  type: NotificationType
  name: string
  template_code?: string // For Kakao
  subject?: string
  content: string
  variables: string[] // e.g., ['{name}', '{url}']
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface NotificationTemplateFormData {
  type: NotificationType
  name: string
  template_code?: string
  subject?: string
  content: string
  variables: string[]
  is_active: boolean
}
