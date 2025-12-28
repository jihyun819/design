import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Base UI 공통 유틸리티 및 타입 정의
 *
 * Base UI는 render prop 패턴을 사용하여 컴포넌트 커스터마이징을 지원합니다.
 * 이 파일은 기존 shadcn/ui의 asChild 패턴을 Base UI의 render prop으로
 * 변환하는 유틸리티와 공통 타입을 제공합니다.
 */

// =============================================================================
// Types
// =============================================================================

/**
 * Base UI Orientation 타입
 */
export type Orientation = "horizontal" | "vertical"

/**
 * Base UI 컴포넌트의 render prop 함수 타입
 * @template Props - 렌더링할 요소에 전달되는 props
 * @template State - 컴포넌트 내부 상태
 */
export type RenderFn<
  Props extends React.HTMLAttributes<HTMLElement> = React.HTMLAttributes<HTMLElement>,
  State extends Record<string, unknown> = Record<string, unknown>
> = (props: Props, state: State) => React.ReactElement

/**
 * asChild를 지원하는 컴포넌트 props 타입 헬퍼
 * Base UI migration 시 점진적 마이그레이션을 위해 사용
 */
export interface AsChildProps {
  /**
   * @deprecated Base UI에서는 render prop 사용 권장
   * 마이그레이션 호환성을 위해 유지
   */
  asChild?: boolean
}

/**
 * Base UI 컴포넌트의 className prop 타입
 * 문자열 또는 상태 기반 함수를 지원
 */
export type ClassNameProp<State extends Record<string, unknown> = Record<string, unknown>> =
  | string
  | ((state: State) => string | undefined)

/**
 * Base UI 컴포넌트의 style prop 타입
 * 객체 또는 상태 기반 함수를 지원
 */
export type StyleProp<State extends Record<string, unknown> = Record<string, unknown>> =
  | React.CSSProperties
  | ((state: State) => React.CSSProperties | undefined)

// =============================================================================
// Utilities
// =============================================================================

/**
 * asChild prop을 Base UI의 render prop으로 변환하는 헬퍼
 *
 * @example
 * // 기존 shadcn/ui 패턴 (asChild)
 * <Button asChild><Link href="/">Home</Link></Button>
 *
 * // Base UI 패턴 (render prop)
 * <Button render={<Link href="/" />} />
 *
 * @param asChild - asChild prop 값
 * @param children - children 요소
 * @returns render prop으로 사용할 ReactElement 또는 undefined
 */
export function asChildToRender(
  asChild: boolean | undefined,
  children: React.ReactNode
): React.ReactElement | undefined {
  if (!asChild || !React.isValidElement(children)) {
    return undefined
  }
  return children as React.ReactElement
}

/**
 * 상태 기반 className을 해결하는 헬퍼
 *
 * @example
 * const className = resolveClassName(
 *   (state) => state.open ? "bg-blue-500" : "bg-gray-500",
 *   { open: true },
 *   "base-class"
 * )
 * // 결과: "base-class bg-blue-500"
 */
export function resolveClassName<State extends Record<string, unknown>>(
  classNameProp: ClassNameProp<State> | undefined,
  state: State,
  ...additionalClasses: (string | undefined)[]
): string {
  const resolvedClassName = typeof classNameProp === "function"
    ? classNameProp(state)
    : classNameProp

  return cn(...additionalClasses, resolvedClassName)
}

/**
 * 상태 기반 style을 해결하는 헬퍼
 */
export function resolveStyle<State extends Record<string, unknown>>(
  styleProp: StyleProp<State> | undefined,
  state: State,
  baseStyle?: React.CSSProperties
): React.CSSProperties | undefined {
  const resolvedStyle = typeof styleProp === "function"
    ? styleProp(state)
    : styleProp

  if (!baseStyle && !resolvedStyle) {
    return undefined
  }

  return { ...baseStyle, ...resolvedStyle }
}

/**
 * data-* 속성을 생성하는 헬퍼
 * Base UI는 자동으로 상태를 data 속성으로 변환하지만,
 * 커스텀 data 속성이 필요한 경우 사용
 *
 * @example
 * dataAttr("orientation", "horizontal")
 * // 결과: { "data-orientation": "horizontal" }
 */
export function dataAttr(
  name: string,
  value: string | boolean | undefined
): Record<string, string> | undefined {
  if (value === undefined || value === false) {
    return undefined
  }

  const attrValue = value === true ? "" : value
  return { [`data-${name}`]: attrValue }
}

/**
 * 여러 data 속성을 병합하는 헬퍼
 *
 * @example
 * mergeDataAttrs(
 *   dataAttr("orientation", "horizontal"),
 *   dataAttr("state", "open"),
 *   dataAttr("disabled", isDisabled)
 * )
 */
export function mergeDataAttrs(
  ...attrs: (Record<string, string> | undefined)[]
): Record<string, string> {
  return Object.assign({}, ...attrs.filter(Boolean))
}

/**
 * 컴포넌트 slot 이름을 data-slot 속성으로 변환
 * shadcn/ui 패턴과의 호환성 유지
 */
export function slotAttr(name: string): { "data-slot": string } {
  return { "data-slot": name }
}