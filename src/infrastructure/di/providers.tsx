/**
 * React DI Provider
 *
 * React 컴포넌트에서 DI 컨테이너를 사용하기 위한 Provider 및 Hook
 */

'use client'

import { createContext, useContext, ReactNode, useMemo } from 'react'
import { DependencyContainer } from 'tsyringe'
import { container } from './container'
import { TOKENS, Token } from './tokens'

/**
 * DI 컨텍스트
 */
const DIContext = createContext<DependencyContainer>(container)

/**
 * DI Provider Props
 */
interface DIProviderProps {
  children: ReactNode
  /** 테스트용 커스텀 컨테이너 */
  testContainer?: DependencyContainer
}

/**
 * DI Provider 컴포넌트
 * 애플리케이션 루트에서 한 번 래핑
 *
 * @example
 * ```tsx
 * // app/layout.tsx
 * import { DIProvider } from '@/infrastructure/di/providers'
 *
 * export default function RootLayout({ children }) {
 *   return (
 *     <html>
 *       <body>
 *         <DIProvider>
 *           {children}
 *         </DIProvider>
 *       </body>
 *     </html>
 *   )
 * }
 * ```
 */
export function DIProvider({ children, testContainer }: DIProviderProps) {
  const containerValue = useMemo(
    () => testContainer || container,
    [testContainer]
  )

  return (
    <DIContext.Provider value={containerValue}>
      {children}
    </DIContext.Provider>
  )
}

/**
 * DI 컨테이너 접근 훅
 */
export function useContainer(): DependencyContainer {
  return useContext(DIContext)
}

/**
 * 의존성 주입 훅
 * 토큰으로 등록된 서비스를 가져옴
 *
 * @example
 * ```tsx
 * function PointBalance() {
 *   const pointRepository = useResolve<IPointRepository>(TOKENS.PointRepository)
 *   // ...
 * }
 * ```
 */
export function useResolve<T>(token: Token): T {
  const container = useContainer()
  return useMemo(() => container.resolve<T>(token), [container, token])
}

/**
 * 여러 의존성을 한 번에 주입하는 훅
 *
 * ⚠️ 중요: tokens 객체는 반드시 useMemo로 감싸거나 컴포넌트 외부에서 정의해야 합니다.
 * 매 렌더링마다 새 객체가 생성되면 무한 재계산이 발생할 수 있습니다.
 *
 * @example
 * ```tsx
 * // ✅ Good: 컴포넌트 외부에서 정의
 * const MY_TOKENS = {
 *   pointRepo: TOKENS.PointRepository,
 *   paymentGateway: TOKENS.PaymentGateway,
 * } as const
 *
 * function MyComponent() {
 *   const { pointRepo, paymentGateway } = useResolveMany(MY_TOKENS)
 * }
 *
 * // ✅ Good: useMemo로 메모이제이션
 * function MyComponent() {
 *   const tokens = useMemo(() => ({
 *     pointRepo: TOKENS.PointRepository,
 *     paymentGateway: TOKENS.PaymentGateway,
 *   }), [])
 *   const { pointRepo, paymentGateway } = useResolveMany(tokens)
 * }
 *
 * // ❌ Bad: 매 렌더링마다 새 객체 생성 (무한 재계산 위험)
 * function MyComponent() {
 *   const { pointRepo } = useResolveMany({
 *     pointRepo: TOKENS.PointRepository, // 새 객체가 계속 생성됨
 *   })
 * }
 * ```
 */
export function useResolveMany<T extends Record<string, Token>>(
  tokens: T
): { [K in keyof T]: unknown } {
  const container = useContainer()
  return useMemo(() => {
    const resolved: Record<string, unknown> = {}
    for (const [key, token] of Object.entries(tokens)) {
      resolved[key] = container.resolve(token)
    }
    return resolved as { [K in keyof T]: unknown }
  }, [container, tokens])
}

/**
 * TOKENS 재내보내기 (편의성)
 */
export { TOKENS }
