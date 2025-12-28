/**
 * Giftishow API 테스트 스크립트
 *
 * 실행 방법:
 *   node frontend/scripts/test-giftishow-api.mjs              (상용 환경)
 *   node frontend/scripts/test-giftishow-api.mjs 01012345678  (쿠폰 발송 테스트)
 *
 * API 문서 기준: 기프티쇼비즈_API연동규격서_v1.04
 *
 * 중요:
 * - HTTP Header에 인증 정보 설정: custom_auth_code, custom_auth_token, api_code, dev_flag
 * - Body에도 api_code, custom_auth_code, custom_auth_token 포함 (일부 API에서 필요)
 */

// 상용 환경 설정
const GIFTISHOW_CONFIG = {
  authCode: 'REAL2ec94195177741bdbd196d1cd0a0beeb',  // 인증 Key (custom_auth_code)
  authToken: '1ohbMBbsNsRhrIlewtAGGg==',              // Token Key (custom_auth_token)
  bannerId: '202507100352984',
  cardId: '202507100302725',                          // template_id
  baseUrl: 'https://bizapi.giftishow.com/bizApi',
  callback: '07045784998',                            // 발신번호 (하이픈 제외)
  userId: 'setmefree15@naver.com',                    // 로그인 ID (이메일)
}

// API 코드 매핑
const API_CODES = {
  '/goods': '0101',       // 상품 정보 리스트
  '/brands': '0102',      // 브랜드 정보 조회
  '/coupons': '0201',     // 쿠폰 상세 정보
  '/cancel': '0202',      // 쿠폰 취소
  '/resend': '0203',      // 쿠폰 재전송
  '/send': '0204',        // 쿠폰 발송 요청
  '/bizmoney': '0301',    // 비즈머니 잔액 정보
}

/**
 * URL-encoded 형식으로 변환
 */
function toFormData(obj) {
  return Object.entries(obj)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')
}

/**
 * API 요청 함수
 * - 인증 정보를 Header와 Body 모두에 설정
 */
async function giftishowRequest(endpoint, body = {}, devMode = false) {
  const url = `${GIFTISHOW_CONFIG.baseUrl}${endpoint}`
  const apiCode = API_CODES[endpoint] || '0000'

  // HTTP Header에 인증 정보 설정
  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Accept': 'application/json',
    'custom_auth_code': GIFTISHOW_CONFIG.authCode,
    'custom_auth_token': GIFTISHOW_CONFIG.authToken,
    'api_code': apiCode,
    'dev_flag': devMode ? 'Y' : 'N',
  }

  // Body에도 인증 정보 포함 (일부 API에서 필요)
  const requestBody = {
    api_code: apiCode,
    custom_auth_code: GIFTISHOW_CONFIG.authCode,
    custom_auth_token: GIFTISHOW_CONFIG.authToken,
    dev_yn: devMode ? 'Y' : 'N',
    ...body,
  }

  const options = {
    method: 'POST',
    headers,
    body: toFormData(requestBody),
  }

  console.log(`\n📡 API 요청: POST ${endpoint}`)
  console.log('📋 Headers:', {
    ...headers,
    custom_auth_token: '***',
    custom_auth_code: headers.custom_auth_code.substring(0, 10) + '...'
  })
  console.log('📦 Body:', JSON.stringify({
    ...requestBody,
    custom_auth_token: '***',
    custom_auth_code: requestBody.custom_auth_code.substring(0, 10) + '...'
  }, null, 2))

  try {
    const response = await fetch(url, options)
    const data = await response.json()

    console.log('✅ Response:', JSON.stringify(data, null, 2))

    const resultCode = data.code || data.resCode
    return {
      success: resultCode === '0000',
      data: data.result || data,
      error: data.message || data.resMsg,
      errorCode: resultCode,
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
    return { success: false, error: error.message }
  }
}

/**
 * 1. 상품 목록 조회 (API 0101)
 */
async function testGetProducts() {
  console.log('\n' + '='.repeat(50))
  console.log('📋 테스트 1: 상품 목록 조회 (API 0101)')
  console.log('='.repeat(50))

  const result = await giftishowRequest('/goods', {
    start: '1',
    size: '20',
  })

  if (result.success) {
    const products = result.data?.goodsList || []
    console.log(`\n✅ 조회된 상품 수: ${products.length}`)

    products.slice(0, 5).forEach((p, i) => {
      console.log(`  ${i + 1}. [${p.goodsCode}] ${p.goodsName} - ${p.realPrice?.toLocaleString()}원`)
    })

    return products[0]
  }

  console.log(`\n❌ 상품 목록 조회 실패: ${result.error} (${result.errorCode})`)
  return null
}

/**
 * 2. 비즈머니 잔액 조회 (API 0301)
 */
async function testGetBalance() {
  console.log('\n' + '='.repeat(50))
  console.log('💰 테스트 2: 비즈머니 잔액 조회 (API 0301)')
  console.log('='.repeat(50))

  const result = await giftishowRequest('/bizmoney', {
    user_id: GIFTISHOW_CONFIG.userId,
  })

  if (result.success) {
    const balance = result.data?.balance || 0
    console.log(`\n✅ 비즈머니 잔액: ${Number(balance).toLocaleString()}원`)
    return balance
  }

  console.log(`\n❌ 잔액 조회 실패: ${result.error} (${result.errorCode})`)
  return null
}

/**
 * 3. 쿠폰 발송 테스트 (API 0204)
 */
async function testSendCoupon(goodsCode, goodsName, phoneNumber) {
  console.log('\n' + '='.repeat(50))
  console.log('🎁 테스트 3: 쿠폰 발송 (API 0204)')
  console.log('='.repeat(50))

  const trId = `LB_${Date.now()}`

  const result = await giftishowRequest('/send', {
    goods_code: goodsCode,
    callback_no: GIFTISHOW_CONFIG.callback,
    phone_no: phoneNumber,
    tr_id: trId,
    mms_msg: `[럭키베리] ${goodsName} 기프티콘이 도착했습니다!`,
    mms_title: '럭키베리 기프티콘',
    template_id: GIFTISHOW_CONFIG.cardId,
    user_id: GIFTISHOW_CONFIG.userId,
    gubun: 'N',  // MMS 발송
  })

  if (result.success) {
    console.log('\n✅ 쿠폰 발송 성공!')
    console.log(`  주문번호: ${result.data?.result?.orderNo || result.data?.orderNo}`)
    console.log(`  거래ID: ${trId}`)
    return result
  }

  console.log(`\n❌ 쿠폰 발송 실패: ${result.error} (${result.errorCode})`)
  return null
}

/**
 * 메인 실행
 */
async function main() {
  console.log('🚀 기프티쇼 API 테스트 시작')
  console.log(`📍 환경: 상용 (dev_flag: N, dev_yn: N)`)
  console.log(`📞 발신번호: ${GIFTISHOW_CONFIG.callback}`)
  console.log(`🔑 인증 Key: ${GIFTISHOW_CONFIG.authCode.substring(0, 10)}...`)
  console.log(`👤 User ID: ${GIFTISHOW_CONFIG.userId}`)

  // 1. 상품 목록 조회
  const firstProduct = await testGetProducts()

  // 2. 잔액 조회
  await testGetBalance()

  // 3. 쿠폰 발송 테스트
  const testPhoneNumber = process.argv[2]

  if (testPhoneNumber) {
    if (firstProduct) {
      console.log(`\n📱 테스트 전화번호: ${testPhoneNumber}`)
      console.log(`🎁 테스트 상품: [${firstProduct.goodsCode}] ${firstProduct.goodsName}`)
      await testSendCoupon(firstProduct.goodsCode, firstProduct.goodsName, testPhoneNumber)
    } else {
      console.log('\n⚠️ 테스트할 상품이 없습니다.')
    }
  } else {
    console.log('\n💡 쿠폰 발송 테스트를 하려면 전화번호를 인자로 전달하세요:')
    console.log('   node frontend/scripts/test-giftishow-api.mjs 01012345678')
  }

  console.log('\n' + '='.repeat(50))
  console.log('🏁 테스트 완료')
  console.log('='.repeat(50))
}

main().catch(console.error)
