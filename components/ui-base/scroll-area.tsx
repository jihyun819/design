"use client"

import * as React from "react"
import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area"
import type { ScrollArea as ScrollAreaNamespace } from "@base-ui/react/scroll-area"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"
import type { Orientation } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * ScrollArea Root State
 */
export type ScrollAreaState = ScrollAreaNamespace.Root.State

/**
 * ScrollArea Scrollbar State
 */
export type ScrollBarState = ScrollAreaNamespace.Scrollbar.State

/**
 * ScrollArea Props
 */
export interface ScrollAreaProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * CSS 클래스명
   */
  className?: string | ((state: ScrollAreaState) => string | undefined)
}

/**
 * ScrollBar Props
 */
export interface ScrollBarProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * 스크롤바 방향
   * @default "vertical"
   */
  orientation?: Orientation
  /**
   * CSS 클래스명
   */
  className?: string | ((state: ScrollBarState) => string | undefined)
}

// =============================================================================
// Components
// =============================================================================

/**
 * ScrollArea 컴포넌트
 *
 * 커스텀 스크롤바를 가진 네이티브 스크롤 컨테이너입니다.
 *
 * @example
 * <ScrollArea className="h-[200px] w-[350px]">
 *   <div>Long content...</div>
 * </ScrollArea>
 */
const ScrollArea = React.forwardRef<HTMLDivElement, ScrollAreaProps>(
  ({ className, children, ...props }, ref) => {
    return (
      <BaseScrollArea.Root
        ref={ref}
        className={(state) => {
          const baseClassName = "relative"
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("scroll-area")}
        {...props}
      >
        <BaseScrollArea.Viewport
          className="focus-visible:ring-violet-500/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1"
          {...slotAttr("scroll-area-viewport")}
        >
          <BaseScrollArea.Content>
            {children}
          </BaseScrollArea.Content>
        </BaseScrollArea.Viewport>
        <ScrollBar />
        <ScrollBar orientation="horizontal" />
        <BaseScrollArea.Corner />
      </BaseScrollArea.Root>
    )
  }
)
ScrollArea.displayName = "ScrollArea"

/**
 * ScrollBar 컴포넌트
 *
 * ScrollArea 내부의 스크롤바입니다.
 * 기본적으로 vertical 방향이며, orientation prop으로 변경 가능합니다.
 */
const ScrollBar = React.forwardRef<HTMLDivElement, ScrollBarProps>(
  ({ className, orientation = "vertical", ...props }, ref) => {
    return (
      <BaseScrollArea.Scrollbar
        ref={ref}
        orientation={orientation}
        className={(state) => {
          const baseClassName = cn(
            "flex touch-none p-px transition-colors select-none",
            orientation === "vertical" &&
              "h-full w-2.5 border-l border-l-transparent",
            orientation === "horizontal" &&
              "h-2.5 flex-col border-t border-t-transparent"
          )
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("scroll-area-scrollbar")}
        {...props}
      >
        <BaseScrollArea.Thumb
          className="bg-border relative flex-1 rounded-full"
          {...slotAttr("scroll-area-thumb")}
        />
      </BaseScrollArea.Scrollbar>
    )
  }
)
ScrollBar.displayName = "ScrollBar"

export { ScrollArea, ScrollBar }
