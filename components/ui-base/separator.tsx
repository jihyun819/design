"use client"

import * as React from "react"
import { Separator as BaseSeparator } from "@base-ui/react/separator"
import type { Separator as SeparatorNamespace } from "@base-ui/react/separator"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"
import type { Orientation } from "./utils"

/**
 * Separator 컴포넌트 State
 * Base UI의 Separator.State를 re-export
 */
export type SeparatorState = SeparatorNamespace.State

/**
 * Separator 컴포넌트 Props
 *
 * Base UI의 Separator.Props를 확장하여 기존 shadcn/ui와
 * 호환되는 인터페이스를 제공합니다.
 */
export interface SeparatorProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * 구분선의 방향
   * @default "horizontal"
   */
  orientation?: Orientation
  /**
   * 장식용 여부 (스크린 리더에서 무시)
   * Base UI는 role="separator"를 자동 적용하므로
   * decorative=true일 경우 role="none"으로 변경
   * @default true
   */
  decorative?: boolean
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: SeparatorState) => string | undefined)
}

/**
 * Separator 컴포넌트
 *
 * 스크린 리더에서 접근 가능한 구분선 요소입니다.
 * Base UI의 Separator를 래핑하여 프로젝트 스타일링을 적용합니다.
 *
 * @example
 * // 기본 사용 (horizontal)
 * <Separator />
 *
 * @example
 * // Vertical separator
 * <Separator orientation="vertical" className="h-6" />
 *
 * @example
 * // 상태 기반 클래스
 * <Separator
 *   className={(state) =>
 *     state.orientation === "vertical" ? "mx-4" : "my-4"
 *   }
 * />
 */
const Separator = React.forwardRef<HTMLDivElement, SeparatorProps>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref
  ) => {
    // decorative가 true면 role="none"으로 스크린 리더에서 무시
    const roleProps = decorative ? { role: "none" as const } : {}

    return (
      <BaseSeparator
        ref={ref}
        orientation={orientation}
        className={(state) => {
          const baseClassName =
            "shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px"

          // className이 함수인 경우 state와 함께 호출
          const customClassName =
            typeof className === "function" ? className(state) : className

          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("separator")}
        {...roleProps}
        {...props}
      />
    )
  }
)
Separator.displayName = "Separator"

export { Separator }