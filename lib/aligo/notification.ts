/**
 * 알림 발송 통합 모듈
 * SMS + 카카오 알림톡 발송 및 로그 저장
 */

import { createServerClient } from '@supabase/ssr'
import { sendSms, SendSmsResult } from './sms'

// 알리고 카카오 알림톡 API 엔드포인트
const ALIGO_KAKAO_URL = 'https://kakaoapi.aligo.in/akv10/alimtalk/send/'
const ALIGO_TEMPLATE_URL = 'https://kakaoapi.aligo.in/akv10/template/list/'

// 승인된 알림톡 템플릿 코드
const TEMPLATE_CODE = {
  REPORT_COMPLETE: 'UE_1890',
}

// 템플릿 캐시 (API 호출 최소화)
interface TemplateInfo {
  content: string
  emType: string | null
  title: string
  buttons: object[]
}
let templateCache: { [key: string]: TemplateInfo } = {}

export type NotificationType = 'report_complete' | 'payment_confirm' | 'report_failed'
export type NotificationChannel = 'sms' | 'kakao' | 'both'

interface NotificationLogData {
  user_id: string
  report_id?: string
  notification_type: 'sms' | 'kakao'
  phone: string
  message: string
  status: 'sent' | 'failed'
  provider_response?: object
}

/**
 * 카카오 알림톡 발송 결과 타입
 */
interface SendKakaoResult {
  success: boolean
  error?: string
  mid?: string
}

/**
 * 템플릿 정보 조회 (캐시 활용)
 */
async function getTemplateInfo(templateCode: string): Promise<TemplateInfo | null> {
  // 캐시 확인
  if (templateCache[templateCode]) {
    return templateCache[templateCode]
  }

  const ALIGO_API_KEY = process.env.ALIGO_API_KEY
  const ALIGO_USER_ID = process.env.ALIGO_USER_ID
  const ALIGO_SENDER_KEY = process.env.ALIGO_SENDER_KEY

  if (!ALIGO_API_KEY || !ALIGO_USER_ID || !ALIGO_SENDER_KEY) {
    console.error('[Kakao] Missing Aligo credentials for template fetch')
    return null
  }

  try {
    const formData = new URLSearchParams({
      apikey: ALIGO_API_KEY,
      userid: ALIGO_USER_ID,
      senderkey: ALIGO_SENDER_KEY,
    })

    const response = await fetch(ALIGO_TEMPLATE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    })

    const result = await response.json()

    if (result.list) {
      for (const tpl of result.list) {
        if (tpl.templtCode === templateCode) {
          const info: TemplateInfo = {
            content: tpl.templtContent || '',
            emType: tpl.templateEmType || null,
            title: tpl.templtTitle || '',
            buttons: tpl.buttons || [],
          }
          // 캐시에 저장
          templateCache[templateCode] = info
          return info
        }
      }
    }
    return null
  } catch (error) {
    console.error('[Kakao] Error fetching template:', error)
    return null
  }
}

/**
 * 카카오 알림톡 발송 (강조표기형 템플릿 지원)
 */
async function sendKakaoAlimtalk(
  phone: string,
  templateCode: string,
  customerName: string,
  productName: string
): Promise<SendKakaoResult> {
  const ALIGO_API_KEY = process.env.ALIGO_API_KEY
  const ALIGO_USER_ID = process.env.ALIGO_USER_ID
  const ALIGO_SENDER = process.env.ALIGO_SENDER
  const ALIGO_SENDER_KEY = process.env.ALIGO_SENDER_KEY

  if (!ALIGO_API_KEY || !ALIGO_USER_ID || !ALIGO_SENDER || !ALIGO_SENDER_KEY) {
    console.error('[Kakao] Missing Aligo credentials')
    return { success: false, error: 'Missing Aligo credentials' }
  }

  try {
    // 템플릿 정보 조회
    const templateInfo = await getTemplateInfo(templateCode)
    if (!templateInfo) {
      console.error(`[Kakao] Template ${templateCode} not found`)
      return { success: false, error: 'Template not found' }
    }

    // 템플릿 내용에서 변수 치환
    let message = templateInfo.content.replace('#{customer_name}', customerName)
    message = message.replace('#{product_name}', productName)

    const formattedPhone = phone.replace(/-/g, '')

    // 발송 데이터 구성
    const formData = new URLSearchParams({
      apikey: ALIGO_API_KEY,
      userid: ALIGO_USER_ID,
      senderkey: ALIGO_SENDER_KEY,
      tpl_code: templateCode,
      sender: ALIGO_SENDER,
      receiver_1: formattedPhone,
      subject_1: '럭키베리 보고서 완료',
      message_1: message,
    })

    // 버튼 정보 추가
    if (templateInfo.buttons.length > 0) {
      formData.append('button_1', JSON.stringify({ button: templateInfo.buttons }))
    }

    // 강조표기형(TEXT) 템플릿은 emtitle_1 필수
    if (templateInfo.emType === 'TEXT' && templateInfo.title) {
      formData.append('emtitle_1', templateInfo.title)
    }

    const response = await fetch(ALIGO_KAKAO_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    })

    const result = await response.json()

    if (result.code === 0 || result.code === '0') {
      console.log(`[Kakao] Alimtalk sent successfully to ${formattedPhone}`)
      return { success: true, mid: result.info?.mid }
    } else {
      console.error(`[Kakao] Alimtalk failed: ${result.message}`)
      return { success: false, error: result.message }
    }
  } catch (error) {
    console.error('[Kakao] Error sending Alimtalk:', error)
    return { success: false, error: error instanceof Error ? error.message : 'Unknown error' }
  }
}

/**
 * 알림 로그 저장 (Supabase)
 */
async function saveNotificationLog(data: NotificationLogData): Promise<void> {
  try {
    const supabaseAdmin = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        cookies: {
          getAll() { return [] },
          setAll() {},
        },
      }
    )

    const { error } = await supabaseAdmin.from('notification_logs').insert({
      user_id: data.user_id,
      report_id: data.report_id,
      notification_type: data.notification_type,
      phone: data.phone,
      message: data.message,
      status: data.status,
      provider_response: data.provider_response,
    })

    if (error) {
      console.error('[Notification] Failed to save log:', error)
    }
  } catch (error) {
    console.error('[Notification] Error saving log:', error)
  }
}

/**
 * 보고서 완료 알림 발송
 */
export async function sendReportCompleteNotification(params: {
  userId: string
  reportId: string
  userName: string
  phone: string
  reportUrl: string
  productName?: string
  channel?: NotificationChannel
}): Promise<{ success: boolean; error?: string }> {
  const {
    userId,
    reportId,
    userName,
    phone,
    reportUrl,
    productName = '2026년 신년운세',
    channel = 'kakao', // 기본값을 kakao로 변경
  } = params

  let kakaoSent = false

  // 카카오 알림톡 발송 (우선 시도)
  if (channel === 'kakao' || channel === 'both') {
    const kakaoResult = await sendKakaoAlimtalk(
      phone,
      TEMPLATE_CODE.REPORT_COMPLETE,
      userName,
      productName
    )

    // 로그용 메시지 (템플릿에서 변수 치환된 내용)
    const kakaoMessage = `${userName}의 ${productName} 보고서가 생성되었습니다.`

    // 로그 저장
    await saveNotificationLog({
      user_id: userId,
      report_id: reportId,
      notification_type: 'kakao',
      phone,
      message: kakaoMessage,
      status: kakaoResult.success ? 'sent' : 'failed',
      provider_response: kakaoResult.mid
        ? { mid: kakaoResult.mid, error: kakaoResult.error }
        : { error: kakaoResult.error },
    })

    if (kakaoResult.success) {
      kakaoSent = true
    } else if (channel === 'kakao') {
      // kakao only인데 실패하면 SMS로 폴백
      console.log('[Notification] Kakao failed, falling back to SMS')
    }
  }

  // SMS 발송 (카카오 실패 시 폴백 또는 'sms'/'both' 채널)
  if (channel === 'sms' || (channel === 'both' && !kakaoSent) || (channel === 'kakao' && !kakaoSent)) {
    const smsMessage = `[럭키베리] ${userName}님, 사주 풀이 보고서가 완성되었습니다!\n\n지금 바로 확인해보세요:\n${reportUrl}`
    const smsResult = await sendSms(phone, smsMessage)

    // 로그 저장
    await saveNotificationLog({
      user_id: userId,
      report_id: reportId,
      notification_type: 'sms',
      phone,
      message: smsMessage,
      status: smsResult.success ? 'sent' : 'failed',
      provider_response: smsResult.msgId
        ? { msg_id: smsResult.msgId, error: smsResult.error }
        : { error: smsResult.error },
    })

    if (!smsResult.success && !kakaoSent) {
      return { success: false, error: smsResult.error }
    }
  }

  return { success: true }
}

/**
 * 결제 완료 알림 발송
 */
export async function sendPaymentConfirmNotification(params: {
  userId: string
  userName: string
  phone: string
  productName: string
  channel?: NotificationChannel
}): Promise<{ success: boolean; error?: string }> {
  const { userId, userName, phone, productName, channel = 'sms' } = params

  const message = `[럭키베리] ${userName}님, ${productName} 결제가 완료되었습니다.\n\n정보 입력이 완료되면 5분 내로 보고서가 생성됩니다.`

  let result: SendSmsResult

  if (channel === 'sms' || channel === 'both') {
    result = await sendSms(phone, message)

    await saveNotificationLog({
      user_id: userId,
      notification_type: 'sms',
      phone,
      message,
      status: result.success ? 'sent' : 'failed',
      provider_response: result.msgId ? { msg_id: result.msgId, error: result.error } : { error: result.error },
    })

    if (!result.success && channel === 'sms') {
      return { success: false, error: result.error }
    }
  }

  return { success: true }
}

/**
 * 보고서 생성 실패 알림 발송
 */
export async function sendReportFailedNotification(params: {
  userId: string
  reportId: string
  userName: string
  phone: string
  channel?: NotificationChannel
}): Promise<{ success: boolean; error?: string }> {
  const { userId, reportId, userName, phone, channel = 'sms' } = params

  const message = `[럭키베리] ${userName}님, 죄송합니다. 보고서 생성 중 문제가 발생했습니다.\n\n고객센터로 연락주시면 빠르게 도와드리겠습니다.`

  let result: SendSmsResult

  if (channel === 'sms' || channel === 'both') {
    result = await sendSms(phone, message)

    await saveNotificationLog({
      user_id: userId,
      report_id: reportId,
      notification_type: 'sms',
      phone,
      message,
      status: result.success ? 'sent' : 'failed',
      provider_response: result.msgId ? { msg_id: result.msgId, error: result.error } : { error: result.error },
    })

    if (!result.success && channel === 'sms') {
      return { success: false, error: result.error }
    }
  }

  return { success: true }
}
