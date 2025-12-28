import { NextRequest, NextResponse } from 'next/server'
import {
  AligoResponse,
  AlimtalkSendRequest,
  AlimtalkSendResponseData,
  AlimtalkMessage,
} from '@/types/aligo'

/**
 * 카카오 알림톡 발송 API
 * POST /api/notifications/alimtalk
 */
export async function POST(request: NextRequest) {
  try {
    // 환경변수 확인
    const ALIGO_API_KEY = process.env.ALIGO_API_KEY
    const ALIGO_USER_ID = process.env.ALIGO_USER_ID
    const ALIGO_SENDER = process.env.ALIGO_SENDER
    const ALIGO_SENDER_KEY = process.env.ALIGO_SENDER_KEY

    if (!ALIGO_API_KEY || !ALIGO_USER_ID || !ALIGO_SENDER || !ALIGO_SENDER_KEY) {
      console.error('Missing Aligo environment variables')
      return NextResponse.json(
        { error: 'Server configuration error: Missing Aligo credentials' },
        { status: 500 }
      )
    }

    // 요청 바디 파싱
    const body = await request.json()
    const { tpl_code, message }: { tpl_code: string; message: AlimtalkMessage } = body

    // 필수 필드 검증
    if (!tpl_code || !message) {
      return NextResponse.json(
        { error: 'Missing required fields: tpl_code, message' },
        { status: 400 }
      )
    }

    if (!message.receiver || !message.subject || !message.message) {
      return NextResponse.json(
        { error: 'Missing message fields: receiver, subject, message' },
        { status: 400 }
      )
    }

    // 전화번호 포맷팅 (하이픈 제거)
    const formattedReceiver = message.receiver.replace(/-/g, '')

    // 버튼 정보 JSON 변환
    let buttonJson: string | undefined
    if (message.button && message.button.length > 0) {
      buttonJson = JSON.stringify({
        button: message.button,
      })
    }

    // 알리고 API 요청 파라미터 구성
    const requestParams: AlimtalkSendRequest = {
      apikey: ALIGO_API_KEY,
      userid: ALIGO_USER_ID,
      senderkey: ALIGO_SENDER_KEY,
      tpl_code,
      sender: ALIGO_SENDER,
      receiver_1: formattedReceiver,
      subject_1: message.subject,
      message_1: message.message,
      button_1: buttonJson,
    }

    // 알리고 API 호출
    const aligoApiUrl = 'https://kakaoapi.aligo.in/akv10/alimtalk/send/'

    const formData = new URLSearchParams()
    Object.entries(requestParams).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value)
      }
    })

    const response = await fetch(aligoApiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    })

    if (!response.ok) {
      console.error('Aligo API request failed:', response.status, response.statusText)
      return NextResponse.json(
        { error: 'Failed to send Alimtalk' },
        { status: response.status }
      )
    }

    const result: AligoResponse<AlimtalkSendResponseData> = await response.json()

    // 알리고 API 응답 확인
    if (result.code !== 0) {
      console.error('Aligo API error:', result.code, result.message)
      return NextResponse.json(
        { error: `Aligo API error: ${result.message}` },
        { status: 400 }
      )
    }

    // 성공 응답
    return NextResponse.json({
      success: true,
      message: 'Alimtalk sent successfully',
      data: result.data,
    })
  } catch (error) {
    console.error('Error sending Alimtalk:', error)
    return NextResponse.json(
      { error: 'Internal Server Error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
