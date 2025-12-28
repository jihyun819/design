/**
 * Result Monad
 *
 * 함수형 에러 처리 패턴을 제공하는 Result 타입
 * - 명시적 에러 핸들링: try-catch 대신 타입 시스템으로 에러 처리
 * - 체이닝 지원: map, flatMap으로 연산 합성
 * - ServiceResponse 호환: 기존 코드와의 마이그레이션 지원
 */

import { DomainError } from '@/domain/errors'

/**
 * 기존 ServiceResponse 타입 (호환성 유지)
 * - errorCode: DomainError의 code 정보 보존
 */
export interface ServiceResponse<T> {
  success: boolean
  data?: T
  error?: string
  /** DomainError의 code 정보 (선택적) */
  errorCode?: string
}

/**
 * Result 타입
 * Ok<T> | Err<E> 유니온 타입으로 성공/실패를 명시적으로 표현
 */
export class Result<T, E = DomainError> {
  private constructor(
    private readonly _isOk: boolean,
    private readonly _value?: T,
    private readonly _error?: E
  ) {}

  /**
   * 성공 Result 생성
   */
  static ok<T, E = DomainError>(value: T): Result<T, E> {
    return new Result<T, E>(true, value, undefined)
  }

  /**
   * 실패 Result 생성
   */
  static err<T, E = DomainError>(error: E): Result<T, E> {
    return new Result<T, E>(false, undefined, error)
  }

  /**
   * 성공 여부 확인
   */
  isOk(): boolean {
    return this._isOk
  }

  /**
   * 실패 여부 확인
   */
  isErr(): boolean {
    return !this._isOk
  }

  /**
   * 값 가져오기 (Ok일 때만)
   * @throws Error if called on Err
   */
  getValue(): T {
    if (!this._isOk) {
      throw new Error('Cannot get value from Err Result. Call isOk() first.')
    }
    return this._value as T
  }

  /**
   * 에러 가져오기 (Err일 때만)
   * @throws Error if called on Ok
   */
  getError(): E {
    if (this._isOk) {
      throw new Error('Cannot get error from Ok Result. Call isErr() first.')
    }
    return this._error as E
  }

  /**
   * 값 변환 (Ok일 때만 적용)
   * Functor: T -> U
   */
  map<U>(fn: (value: T) => U): Result<U, E> {
    if (this._isOk) {
      return Result.ok<U, E>(fn(this._value as T))
    }
    return Result.err<U, E>(this._error as E)
  }

  /**
   * 에러 변환 (Err일 때만 적용)
   */
  mapErr<F>(fn: (error: E) => F): Result<T, F> {
    if (this._isOk) {
      return Result.ok<T, F>(this._value as T)
    }
    return Result.err<T, F>(fn(this._error as E))
  }

  /**
   * Result 반환 함수와 합성 (Monad bind)
   * flatMap: (T -> Result<U, E>) -> Result<U, E>
   */
  flatMap<U>(fn: (value: T) => Result<U, E>): Result<U, E> {
    if (this._isOk) {
      return fn(this._value as T)
    }
    return Result.err<U, E>(this._error as E)
  }

  /**
   * 기본값 반환 (Err일 때)
   */
  unwrapOr(defaultValue: T): T {
    if (this._isOk) {
      return this._value as T
    }
    return defaultValue
  }

  /**
   * 패턴 매칭
   * Ok/Err 각각에 대해 핸들러 실행
   */
  match<U>(handlers: { ok: (value: T) => U; err: (error: E) => U }): U {
    if (this._isOk) {
      return handlers.ok(this._value as T)
    }
    return handlers.err(this._error as E)
  }

  /**
   * ServiceResponse로 변환 (기존 코드 호환)
   * DomainError의 code 정보도 함께 보존
   */
  toServiceResponse(): ServiceResponse<T> {
    if (this._isOk) {
      return {
        success: true,
        data: this._value,
      }
    }

    // DomainError인 경우 code 정보 보존
    if (this._error instanceof DomainError) {
      return {
        success: false,
        error: this._error.message,
        errorCode: this._error.code,
      }
    }

    return {
      success: false,
      error: this._error instanceof Error ? this._error.message : String(this._error),
    }
  }

  /**
   * ServiceResponse에서 Result로 변환
   */
  static fromServiceResponse<T>(response: ServiceResponse<T>): Result<T, string> {
    if (response.success && response.data !== undefined) {
      return Result.ok<T, string>(response.data)
    }
    return Result.err<T, string>(response.error || 'Unknown error')
  }

  /**
   * 여러 Result를 하나로 합침
   * 모두 Ok면 값들의 배열로, 하나라도 Err면 첫 번째 에러 반환
   */
  static combine<T, E>(results: Result<T, E>[]): Result<T[], E> {
    const values: T[] = []
    for (const result of results) {
      if (result.isErr()) {
        return Result.err<T[], E>(result.getError())
      }
      values.push(result.getValue())
    }
    return Result.ok<T[], E>(values)
  }

  /**
   * Promise<Result>를 Result<Promise>로 변환
   */
  static async fromPromise<T, E = Error>(
    promise: Promise<T>,
    errorMapper: (e: unknown) => E
  ): Promise<Result<T, E>> {
    try {
      const value = await promise
      return Result.ok<T, E>(value)
    } catch (e) {
      return Result.err<T, E>(errorMapper(e))
    }
  }

  /**
   * nullable 값을 Result로 변환
   */
  static fromNullable<T, E>(
    value: T | null | undefined,
    error: E
  ): Result<T, E> {
    if (value === null || value === undefined) {
      return Result.err<T, E>(error)
    }
    return Result.ok<T, E>(value)
  }
}
