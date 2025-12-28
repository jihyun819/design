/**
 * Domain Error Base Classes
 *
 * 도메인 에러 계층 구조
 * - DomainError: 모든 도메인 에러의 기반 클래스
 * - ValidationError: 유효성 검사 실패
 * - NotFoundError: 리소스 미발견
 * - UnauthorizedError: 인증 실패
 * - BusinessRuleError: 비즈니스 규칙 위반
 */

/**
 * 도메인 에러 기반 클래스
 * 모든 도메인 에러는 이 클래스를 상속해야 함
 */
export abstract class DomainError extends Error {
  abstract readonly code: string

  constructor(message: string) {
    super(message)
    this.name = this.constructor.name
    // Error 서브클래스에서 프로토타입 체인 보장
    Object.setPrototypeOf(this, new.target.prototype)
  }

  /**
   * 에러 정보를 JSON 형태로 변환
   */
  toJSON(): { code: string; message: string; name: string } {
    return {
      code: this.code,
      message: this.message,
      name: this.name,
    }
  }
}

/**
 * 유효성 검사 실패 에러
 * Value Object 생성 시 검증 실패, 입력값 검증 실패 등
 */
export class ValidationError extends DomainError {
  readonly code: string = 'VALIDATION_ERROR'

  constructor(message: string, public readonly field?: string) {
    super(message)
  }

  static invalidField(field: string, reason: string): ValidationError {
    return new ValidationError(`${field}: ${reason}`, field)
  }

  static required(field: string): ValidationError {
    return new ValidationError(`${field}은(는) 필수입니다`, field)
  }

  static invalidFormat(field: string, format: string): ValidationError {
    return new ValidationError(`${field}의 형식이 올바르지 않습니다. 형식: ${format}`, field)
  }
}

/**
 * 리소스 미발견 에러
 * 데이터베이스 조회 실패, API 리소스 미발견 등
 */
export class NotFoundError extends DomainError {
  readonly code: string = 'NOT_FOUND'

  constructor(
    message: string,
    public readonly resourceType?: string,
    public readonly resourceId?: string
  ) {
    super(message)
  }

  static byId(resourceType: string, id: string): NotFoundError {
    return new NotFoundError(
      `${resourceType}을(를) 찾을 수 없습니다: ${id}`,
      resourceType,
      id
    )
  }
}

/**
 * 인증 실패 에러
 * 로그인 실패, 토큰 만료, 권한 없음 등
 */
export class UnauthorizedError extends DomainError {
  readonly code: string = 'UNAUTHORIZED'

  static invalidCredentials(): UnauthorizedError {
    return new UnauthorizedError('인증 정보가 올바르지 않습니다')
  }

  static tokenExpired(): UnauthorizedError {
    return new UnauthorizedError('인증이 만료되었습니다. 다시 로그인해주세요')
  }

  static insufficientPermission(): UnauthorizedError {
    return new UnauthorizedError('권한이 없습니다')
  }
}

/**
 * 비즈니스 규칙 위반 에러
 * 도메인 불변식 위반, 비즈니스 로직 규칙 위반 등
 */
export class BusinessRuleError extends DomainError {
  readonly code: string = 'BUSINESS_RULE_VIOLATION'

  constructor(message: string, public readonly rule?: string) {
    super(message)
  }

  static violation(rule: string, details?: string): BusinessRuleError {
    const message = details ? `${rule}: ${details}` : rule
    return new BusinessRuleError(message, rule)
  }
}

/**
 * 인프라 에러
 * 네트워크 오류, 데이터베이스 오류 등
 */
export class InfrastructureError extends DomainError {
  readonly code: string = 'INFRASTRUCTURE_ERROR'

  constructor(message: string, public readonly originalError?: Error) {
    super(message)
  }

  static networkError(details?: string): InfrastructureError {
    return new InfrastructureError(`네트워크 오류가 발생했습니다${details ? `: ${details}` : ''}`)
  }

  static databaseError(details?: string): InfrastructureError {
    return new InfrastructureError(`데이터베이스 오류가 발생했습니다${details ? `: ${details}` : ''}`)
  }

  static concurrencyError(details?: string): InfrastructureError {
    return new InfrastructureError(`동시성 충돌이 발생했습니다${details ? `: ${details}` : ''}`)
  }

  static businessError(details: string): InfrastructureError {
    return new InfrastructureError(details)
  }

  static externalServiceError(serviceName: string, details?: string): InfrastructureError {
    return new InfrastructureError(
      `외부 서비스 오류 (${serviceName})${details ? `: ${details}` : ''}`
    )
  }
}
