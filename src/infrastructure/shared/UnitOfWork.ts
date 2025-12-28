/**
 * UnitOfWork
 *
 * 트랜잭션 관리를 위한 Unit of Work 패턴 구현
 * Supabase는 네이티브 트랜잭션을 지원하지 않으므로
 * RPC 함수를 통한 DB-side 트랜잭션으로 구현
 */

import { SupabaseClient } from '@supabase/supabase-js'
import { Result } from '@/shared/result'
import { InfrastructureError } from '@/domain/errors'

/**
 * Unit of Work 인터페이스
 */
export interface IUnitOfWork {
  /**
   * 트랜잭션 내에서 작업 실행
   * DB-side에서 BEGIN...COMMIT/ROLLBACK 수행
   */
  executeInTransaction<T>(
    operation: (supabase: SupabaseClient) => Promise<Result<T, Error>>
  ): Promise<Result<T, InfrastructureError>>

  /**
   * RPC 함수를 통한 원자적 작업 실행
   */
  executeRpc<TParams, TResult>(
    functionName: string,
    params: TParams
  ): Promise<Result<TResult, InfrastructureError>>
}

/**
 * Supabase 기반 Unit of Work 구현
 *
 * Supabase의 제한사항:
 * - JavaScript SDK에서는 트랜잭션 지원 X
 * - RPC 함수 내에서만 트랜잭션 사용 가능
 *
 * 해결책:
 * 1. 단순 원자적 작업: RPC 함수로 처리
 * 2. 복잡한 트랜잭션: Edge Function 또는 DB 함수로 처리
 */
export class SupabaseUnitOfWork implements IUnitOfWork {
  constructor(private readonly supabase: SupabaseClient) {}

  /**
   * 트랜잭션 내에서 작업 실행
   *
   * 주의: Supabase JS SDK는 진정한 트랜잭션을 지원하지 않음
   * 이 메서드는 RPC 함수를 통해 DB-side 트랜잭션을 실행할 때 사용
   *
   * @example
   * ```ts
   * const result = await unitOfWork.executeInTransaction(async (supabase) => {
   *   // 이 콜백 내의 작업은 단일 RPC 호출로 래핑되어야 함
   *   return await supabase.rpc('my_transaction_function', params)
   * })
   * ```
   */
  async executeInTransaction<T>(
    operation: (supabase: SupabaseClient) => Promise<Result<T, Error>>
  ): Promise<Result<T, InfrastructureError>> {
    try {
      const result = await operation(this.supabase)

      if (result.isErr()) {
        const error = result.getError()
        return Result.err(InfrastructureError.databaseError(error.message))
      }

      return Result.ok(result.getValue())
    } catch (error) {
      return Result.err(
        InfrastructureError.databaseError(
          error instanceof Error ? error.message : 'Transaction failed'
        )
      )
    }
  }

  /**
   * RPC 함수를 통한 원자적 작업 실행
   *
   * PostgreSQL 함수 내에서 트랜잭션이 자동으로 관리됨
   *
   * @param functionName RPC 함수 이름
   * @param params 함수 파라미터
   */
  async executeRpc<TParams, TResult>(
    functionName: string,
    params: TParams
  ): Promise<Result<TResult, InfrastructureError>> {
    const { data, error } = await this.supabase.rpc(functionName, params as Record<string, unknown>)

    if (error) {
      // RPC 에러 분류
      if (error.code === 'PGRST202') {
        return Result.err(
          InfrastructureError.databaseError(`RPC 함수를 찾을 수 없습니다: ${functionName}`)
        )
      }

      if (error.message.includes('insufficient_points')) {
        return Result.err(InfrastructureError.businessError('포인트가 부족합니다'))
      }

      if (error.message.includes('concurrent_modification')) {
        return Result.err(InfrastructureError.concurrencyError('동시 수정 충돌이 발생했습니다'))
      }

      return Result.err(InfrastructureError.databaseError(error.message))
    }

    return Result.ok(data as TResult)
  }
}

/**
 * 테스트용 Mock Unit of Work
 */
export class MockUnitOfWork implements IUnitOfWork {
  private operations: Array<{ name: string; params: unknown }> = []
  private mockResults: Map<string, unknown> = new Map()

  /**
   * Mock 결과 설정
   */
  setMockResult<T>(functionName: string, result: T): void {
    this.mockResults.set(functionName, result)
  }

  /**
   * 실행된 작업 기록 조회
   */
  getExecutedOperations(): Array<{ name: string; params: unknown }> {
    return [...this.operations]
  }

  /**
   * 기록 초기화
   */
  clear(): void {
    this.operations = []
    this.mockResults.clear()
  }

  async executeInTransaction<T>(
    operation: (supabase: SupabaseClient) => Promise<Result<T, Error>>
  ): Promise<Result<T, InfrastructureError>> {
    this.operations.push({ name: 'transaction', params: null })

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const result = await operation(null as any)
      if (result.isErr()) {
        return Result.err(InfrastructureError.databaseError(result.getError().message))
      }
      return Result.ok(result.getValue())
    } catch (error) {
      return Result.err(
        InfrastructureError.databaseError(error instanceof Error ? error.message : 'Mock error')
      )
    }
  }

  async executeRpc<TParams, TResult>(
    functionName: string,
    params: TParams
  ): Promise<Result<TResult, InfrastructureError>> {
    this.operations.push({ name: functionName, params })

    const mockResult = this.mockResults.get(functionName)
    if (mockResult !== undefined) {
      return Result.ok(mockResult as TResult)
    }

    return Result.err(InfrastructureError.databaseError(`No mock result for: ${functionName}`))
  }
}
