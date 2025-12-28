/**
 * Aligo SMS API 연동 모듈
 *
 * 환경변수:
 * - ALIGO_API_KEY: 알리고 API 키
 * - ALIGO_USER_ID: 알리고 사용자 ID
 * - ALIGO_SENDER: 발신자 번호 (알리고에 등록된 번호)
 * - FIXIE_URL: Fixie 프록시 URL (알리고 IP 화이트리스트용)
 */

import fetch from 'node-fetch'
import { HttpsProxyAgent } from 'https-proxy-agent'

// 알리고 API 엔드포인트
const ALIGO_API_URL = 'https://apis.aligo.in/send/'

// 최대 메시지 길이 (bytes)
const MAX_MESSAGE_BYTES = 2000

interface AligoResponse {
  result_code: number | string
  message: string
  msg_id?: number
  success_cnt?: number
  error_cnt?: number
}

export interface SendSmsResult {
  success: boolean
  msgId?: string
  receiver: string
  message: string
  error?: string
}

/**
 * 전화번호 유효성 검증 (한국 휴대폰)
 */
export function validatePhone(phone: string): boolean {
  const phoneClean = phone.replace(/-/g, '').replace(/\s/g, '')
  const pattern = /^01[0-9]\d{7,8}$/
  return pattern.test(phoneClean)
}

/**
 * 전화번호 정리 (하이픈, 공백 제거)
 */
export function cleanPhone(phone: string): string {
  return phone.replace(/-/g, '').replace(/\s/g, '')
}

/**
 * 환경변수 체크
 */
function checkEnvVariables(): { valid: boolean; missing: string[] } {
  const required = ['ALIGO_API_KEY', 'ALIGO_USER_ID', 'ALIGO_SENDER', 'FIXIE_URL']
  const missing = required.filter((key) => !process.env[key])
  return { valid: missing.length === 0, missing }
}

/**
 * SMS 발송
 * @param receiver 수신자 전화번호
 * @param message 메시지 내용
 * @param testMode 테스트 모드 (true면 실제 발송 안함)
 */
export async function sendSms(
  receiver: string,
  message: string,
  testMode?: boolean
): Promise<SendSmsResult> {
  try {
    // 환경변수 체크
    const envCheck = checkEnvVariables()
    if (!envCheck.valid) {
      console.error('Missing environment variables:', envCheck.missing)
      return {
        success: false,
        receiver: cleanPhone(receiver),
        message,
        error: `Missing environment variables: ${envCheck.missing.join(', ')}`,
      }
    }

    // 전화번호 검증
    if (!validatePhone(receiver)) {
      return {
        success: false,
        receiver: cleanPhone(receiver),
        message,
        error: 'Invalid phone number format',
      }
    }

    // 메시지 길이 체크
    const messageBytes = Buffer.byteLength(message, 'utf8')
    if (messageBytes > MAX_MESSAGE_BYTES) {
      return {
        success: false,
        receiver: cleanPhone(receiver),
        message,
        error: `Message too long (${messageBytes} bytes, max ${MAX_MESSAGE_BYTES})`,
      }
    }

    // 알리고 API 요청 데이터
    const formData = new URLSearchParams({
      key: process.env.ALIGO_API_KEY!,
      user_id: process.env.ALIGO_USER_ID!,
      sender: cleanPhone(process.env.ALIGO_SENDER!),
      receiver: cleanPhone(receiver),
      msg: message,
      // 테스트 모드 설정 (production이 아니거나 명시적 testMode일 때)
      testmode_yn: testMode ?? process.env.NODE_ENV !== 'production' ? 'Y' : 'N',
    })

    console.log(`[SMS] Sending to ${cleanPhone(receiver)} via Fixie proxy...`)

    // Fixie 프록시 에이전트 생성
    const agent = new HttpsProxyAgent(process.env.FIXIE_URL!)

    // 알리고 API 호출 (Fixie 프록시 경유)
    const response = await fetch(ALIGO_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
      agent,
    })

    if (!response.ok) {
      console.error(`[SMS] Aligo API HTTP error: ${response.status}`)
      return {
        success: false,
        receiver: cleanPhone(receiver),
        message,
        error: `Aligo API error: HTTP ${response.status}`,
      }
    }

    const result = (await response.json()) as AligoResponse
    console.log('[SMS] Aligo API response:', result)

    // 결과 코드 확인 (1 또는 "1"이면 성공)
    const isSuccess = result.result_code === 1 || result.result_code === '1'

    if (isSuccess) {
      console.log(`[SMS] Success: msg_id=${result.msg_id}, receiver=${cleanPhone(receiver)}`)
      return {
        success: true,
        msgId: result.msg_id?.toString(),
        receiver: cleanPhone(receiver),
        message,
      }
    } else {
      console.error(`[SMS] Failed: ${result.message}`)
      return {
        success: false,
        receiver: cleanPhone(receiver),
        message,
        error: result.message || 'Unknown Aligo error',
      }
    }
  } catch (error) {
    console.error('[SMS] Error:', error)
    return {
      success: false,
      receiver: cleanPhone(receiver),
      message,
      error: error instanceof Error ? error.message : 'Unknown error',
    }
  }
}

/**
 * 보고서 완료 SMS 발송
 * @param receiver 수신자 전화번호
 * @param userName 사용자 이름
 * @param reportUrl 보고서 URL
 */
export async function sendReportCompleteSms(
  receiver: string,
  userName: string,
  reportUrl: string
): Promise<SendSmsResult> {
  const message = `[럭키베리] ${userName}님, 사주 풀이 보고서가 완성되었습니다!\n\n지금 바로 확인해보세요:\n${reportUrl}`
  return sendSms(receiver, message)
}

/**
 * 결제 완료 SMS 발송
 * @param receiver 수신자 전화번호
 * @param userName 사용자 이름
 * @param productName 상품명
 */
export async function sendPaymentConfirmSms(
  receiver: string,
  userName: string,
  productName: string
): Promise<SendSmsResult> {
  const message = `[럭키베리] ${userName}님, ${productName} 결제가 완료되었습니다.\n\n정보 입력이 완료되면 5분 내로 보고서가 생성됩니다.`
  return sendSms(receiver, message)
}
