/**
 * 저렴한 상품 검색 스크립트
 * 1000원 미만 상품을 찾아서 발송 테스트
 */

const GIFTISHOW_CONFIG = {
  authCode: 'REAL2ec94195177741bdbd196d1cd0a0beeb',
  authToken: '1ohbMBbsNsRhrIlewtAGGg==',
  bannerId: '202507100352984',
  cardId: '202507100302725',
  baseUrl: 'https://bizapi.giftishow.com/bizApi',
  callback: '07045784998',
  userId: 'setmefree15@naver.com',
}

function toFormData(obj) {
  return Object.entries(obj)
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`)
    .join('&')
}

async function giftishowRequest(endpoint, body = {}) {
  const url = `${GIFTISHOW_CONFIG.baseUrl}${endpoint}`
  const apiCode = endpoint === '/goods' ? '0101' : endpoint === '/send' ? '0204' : endpoint === '/bizmoney' ? '0301' : '0000'

  const headers = {
    'Content-Type': 'application/x-www-form-urlencoded',
    'Accept': 'application/json',
    'custom_auth_code': GIFTISHOW_CONFIG.authCode,
    'custom_auth_token': GIFTISHOW_CONFIG.authToken,
    'api_code': apiCode,
    'dev_flag': 'N',
  }

  const requestBody = {
    api_code: apiCode,
    custom_auth_code: GIFTISHOW_CONFIG.authCode,
    custom_auth_token: GIFTISHOW_CONFIG.authToken,
    dev_yn: 'N',
    ...body,
  }

  const response = await fetch(url, {
    method: 'POST',
    headers,
    body: toFormData(requestBody),
  })

  const data = await response.json()
  const resultCode = data.code || data.resCode

  return {
    success: resultCode === '0000',
    data: data.result || data,
    error: data.message || data.resMsg,
    errorCode: resultCode,
  }
}

async function main() {
  console.log('🔍 저렴한 상품 검색 중...\n')

  // 잔액 확인
  const balanceResult = await giftishowRequest('/bizmoney', {
    user_id: GIFTISHOW_CONFIG.userId,
  })

  const balance = balanceResult.success ? Number(balanceResult.data?.balance || 0) : 0
  console.log(`💰 현재 비즈머니 잔액: ${balance.toLocaleString()}원\n`)

  // 상품 500개 조회해서 저렴한 것 찾기
  const result = await giftishowRequest('/goods', {
    start: '1',
    size: '500',
  })

  if (!result.success) {
    console.log('❌ 상품 조회 실패:', result.error)
    return
  }

  const products = result.data?.goodsList || []
  console.log(`📦 총 ${products.length}개 상품 조회됨`)

  // 가격순 정렬
  const sortedProducts = products
    .filter(p => p.realPrice > 0 && p.goodsStateCd === 'SALE')
    .sort((a, b) => a.realPrice - b.realPrice)

  console.log('\n📊 가격순 상위 20개 상품:')
  console.log('─'.repeat(80))

  sortedProducts.slice(0, 20).forEach((p, i) => {
    const affordable = p.realPrice <= balance ? '✅' : '❌'
    console.log(`${affordable} ${i + 1}. [${p.goodsCode}] ${p.goodsName}`)
    console.log(`   💵 ${p.realPrice.toLocaleString()}원 (할인가: ${p.discountPrice?.toLocaleString()}원) - ${p.brandName}`)
  })

  // 920원 이하 상품 찾기
  const affordableProducts = sortedProducts.filter(p => p.realPrice <= balance)

  console.log('\n' + '═'.repeat(80))
  console.log(`💡 ${balance}원 이하 구매 가능한 상품: ${affordableProducts.length}개`)

  if (affordableProducts.length > 0) {
    console.log('\n🎯 구매 가능한 상품 목록:')
    affordableProducts.forEach((p, i) => {
      console.log(`  ${i + 1}. [${p.goodsCode}] ${p.goodsName} - ${p.realPrice.toLocaleString()}원`)
    })
  } else {
    console.log('\n⚠️ 현재 잔액으로 구매 가능한 상품이 없습니다.')
    console.log(`   최저가 상품: ${sortedProducts[0]?.goodsName} - ${sortedProducts[0]?.realPrice.toLocaleString()}원`)
  }

  // 1000원 미만 상품 검색
  const under1000 = sortedProducts.filter(p => p.realPrice < 1000)
  console.log(`\n🍬 1000원 미만 상품: ${under1000.length}개`)
  under1000.forEach((p, i) => {
    console.log(`  ${i + 1}. [${p.goodsCode}] ${p.goodsName} - ${p.realPrice.toLocaleString()}원`)
  })

  // 테스트 발송 (전화번호가 인자로 주어진 경우)
  const phoneNumber = process.argv[2]
  const targetGoodsCode = process.argv[3]

  if (phoneNumber && targetGoodsCode) {
    const targetProduct = sortedProducts.find(p => p.goodsCode === targetGoodsCode)
    if (targetProduct) {
      console.log('\n' + '═'.repeat(80))
      console.log(`🎁 쿠폰 발송 테스트`)
      console.log(`   상품: ${targetProduct.goodsName}`)
      console.log(`   가격: ${targetProduct.realPrice.toLocaleString()}원`)
      console.log(`   수신번호: ${phoneNumber}`)

      const trId = `LB_${Date.now()}`
      const sendResult = await giftishowRequest('/send', {
        goods_code: targetGoodsCode,
        callback_no: GIFTISHOW_CONFIG.callback,
        phone_no: phoneNumber,
        tr_id: trId,
        mms_msg: `[럭키베리] ${targetProduct.goodsName} 기프티콘이 도착했습니다!`,
        mms_title: '럭키베리 기프티콘',
        template_id: GIFTISHOW_CONFIG.cardId,
        user_id: GIFTISHOW_CONFIG.userId,
        gubun: 'N',
      })

      if (sendResult.success) {
        console.log('\n✅ 쿠폰 발송 성공!')
        console.log(`   주문번호: ${sendResult.data?.result?.orderNo || sendResult.data?.orderNo}`)
        console.log(`   거래ID: ${trId}`)
      } else {
        console.log(`\n❌ 쿠폰 발송 실패: ${sendResult.error} (${sendResult.errorCode})`)
      }
    } else {
      console.log(`\n❌ 상품코드 ${targetGoodsCode}를 찾을 수 없습니다.`)
    }
  } else if (phoneNumber) {
    console.log('\n💡 발송하려면 상품코드도 함께 입력하세요:')
    console.log('   node frontend/scripts/find-cheap-products.mjs 01098076639 G00001234567')
  }
}

main().catch(console.error)
