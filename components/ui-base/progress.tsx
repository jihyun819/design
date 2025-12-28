"use client"

import * as React from "react"
import { Progress as BaseProgress } from "@base-ui/react/progress"
import type { Progress as ProgressNamespace } from "@base-ui/react/progress"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

/**
 * Progress 컴포넌트 State
 * Base UI의 Progress.Root.State를 re-export
 */
export type ProgressState = ProgressNamespace.Root.State

/**
 * Progress 컴포넌트 Props
 *
 * Base UI의 Progress.Root를 확장하여 기존 shadcn/ui와
 * 호환되는 인터페이스를 제공합니다.
 */
export interface ProgressProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * 현재 진행률 값 (0-100)
   * null일 경우 indeterminate 상태
   */
  value?: number | null
  /**
   * 최소값
   * @default 0
   */
  min?: number
  /**
   * 최대값
   * @default 100
   */
  max?: number
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: ProgressState) => string | undefined)
  /**
   * Indicator에 적용할 CSS 클래스명
   */
  indicatorClassName?: string | ((state: ProgressState) => string | undefined)
}

/**
 * Progress 컴포넌트
 *
 * 작업의 진행 상태를 시각적으로 표시하는 프로그레스 바입니다.
 * Base UI의 Progress를 래핑하여 프로젝트 스타일링을 적용합니다.
 *
 * @example
 * // 기본 사용
 * <Progress value={50} />
 *
 * @example
 * // 커스텀 스타일
 * <Progress value={75} className="h-4" />
 *
 * @example
 * // Indeterminate 상태
 * <Progress value={null} />
 *
 * @example
 * // 상태 기반 클래스
 * <Progress
 *   value={100}
 *   className={(state) =>
 *     state.status === "complete" ? "bg-green-200" : "bg-gray-200"
 *   }
 * />
 */
const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  (
    {
      className,
      indicatorClassName,
      value,
      min = 0,
      max = 100,
      ...props
    },
    ref
  ) => {
    return (
      <BaseProgress.Root
        ref={ref}
        value={value ?? null}
        min={min}
        max={max}
        className={(state) => {
          const baseClassName =
            "relative h-2 w-full overflow-hidden rounded-full bg-primary/20"

          // className이 함수인 경우 state와 함께 호출
          const customClassName =
            typeof className === "function" ? className(state) : className

          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("progress")}
        {...props}
      >
        <BaseProgress.Track className="h-full w-full">
          <BaseProgress.Indicator
            className={(state) => {
              const baseIndicatorClassName =
                "h-full w-full flex-1 bg-primary transition-all"

              const customIndicatorClassName =
                typeof indicatorClassName === "function"
                  ? indicatorClassName(state)
                  : indicatorClassName

              return cn(baseIndicatorClassName, customIndicatorClassName)
            }}
            {...slotAttr("progress-indicator")}
          />
        </BaseProgress.Track>
      </BaseProgress.Root>
    )
  }
)
Progress.displayName = "Progress"

export { Progress }
