/**
 * Referral Domain Errors
 *
 * 레퍼럴(친구 초대) 도메인 에러 정의
 */

import { DomainError } from '@/domain/errors/DomainError'

/**
 * 레퍼럴 에러 코드
 */
export enum ReferralErrorCode {
  INVALID_CODE = 'REFERRAL_INVALID_CODE',
  CODE_NOT_FOUND = 'REFERRAL_CODE_NOT_FOUND',
  ALREADY_USED = 'REFERRAL_ALREADY_USED',
  SELF_REFERRAL = 'REFERRAL_SELF_REFERRAL',
  EXPIRED = 'REFERRAL_EXPIRED',
  MAX_REFERRALS_REACHED = 'REFERRAL_MAX_REACHED',
  TOKEN_NOT_FOUND = 'DISCOUNT_TOKEN_NOT_FOUND',
  TOKEN_EXPIRED = 'DISCOUNT_TOKEN_EXPIRED',
  TOKEN_ALREADY_USED = 'DISCOUNT_TOKEN_ALREADY_USED',
  MIN_PURCHASE_NOT_MET = 'DISCOUNT_MIN_PURCHASE_NOT_MET',
  ALREADY_HAS_REFERRER = 'REFERRAL_ALREADY_HAS_REFERRER',
  REFERRAL_DISABLED = 'REFERRAL_DISABLED',
}

/**
 * 레퍼럴 에러 기반 클래스
 */
export class ReferralError extends DomainError {
  readonly code: string

  constructor(code: ReferralErrorCode, message: string) {
    super(message)
    this.code = code
  }

  // ========== 레퍼럴 코드 관련 ==========

  static invalidCode(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.INVALID_CODE,
      '유효하지 않은 초대 코드입니다'
    )
  }

  static codeNotFound(code: string): ReferralError {
    return new ReferralError(
      ReferralErrorCode.CODE_NOT_FOUND,
      `초대 코드를 찾을 수 없습니다: ${code}`
    )
  }

  static alreadyUsed(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.ALREADY_USED,
      '이미 사용된 초대 코드입니다'
    )
  }

  static selfReferral(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.SELF_REFERRAL,
      '자신의 초대 코드는 사용할 수 없습니다'
    )
  }

  static expired(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.EXPIRED,
      '초대 할인이 만료되었습니다 (24시간 초과)'
    )
  }

  static maxReferralsReached(max: number): ReferralError {
    return new ReferralError(
      ReferralErrorCode.MAX_REFERRALS_REACHED,
      `최대 초대 횟수(${max}회)에 도달했습니다`
    )
  }

  static alreadyHasReferrer(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.ALREADY_HAS_REFERRER,
      '이미 다른 초대를 통해 가입하셨습니다'
    )
  }

  static disabled(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.REFERRAL_DISABLED,
      '현재 친구 초대 이벤트가 진행 중이 아닙니다'
    )
  }

  // ========== 할인 토큰 관련 ==========

  static tokenNotFound(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.TOKEN_NOT_FOUND,
      '사용 가능한 할인 토큰이 없습니다'
    )
  }

  static tokenExpired(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.TOKEN_EXPIRED,
      '할인 토큰이 만료되었습니다'
    )
  }

  static tokenAlreadyUsed(): ReferralError {
    return new ReferralError(
      ReferralErrorCode.TOKEN_ALREADY_USED,
      '이미 사용된 할인 토큰입니다'
    )
  }

  static minPurchaseNotMet(minAmount: number): ReferralError {
    return new ReferralError(
      ReferralErrorCode.MIN_PURCHASE_NOT_MET,
      `최소 결제 금액(${minAmount.toLocaleString()}원) 이상 구매해야 할인을 받을 수 있습니다`
    )
  }
}
