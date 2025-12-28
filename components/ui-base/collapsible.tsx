"use client"

import * as React from "react"
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible"
import type { Collapsible as CollapsibleNamespace } from "@base-ui/react/collapsible"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * Collapsible State
 */
export type CollapsibleState = CollapsibleNamespace.Root.State

/**
 * Collapsible Panel State
 */
export type CollapsiblePanelState = CollapsibleNamespace.Panel.State

/**
 * Collapsible Root Props
 */
export interface CollapsibleProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className" | "defaultValue"> {
  /**
   * 열림 상태 (controlled)
   */
  open?: boolean
  /**
   * 기본 열림 상태 (uncontrolled)
   */
  defaultOpen?: boolean
  /**
   * 열림 상태 변경 핸들러
   */
  onOpenChange?: (open: boolean) => void
  /**
   * 비활성화 여부
   */
  disabled?: boolean
  /**
   * CSS 클래스명
   */
  className?: string | ((state: CollapsibleState) => string | undefined)
}

/**
 * Collapsible Trigger Props
 */
export interface CollapsibleTriggerProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  /**
   * CSS 클래스명
   */
  className?: string | ((state: CollapsibleState) => string | undefined)
}

/**
 * Collapsible Content Props
 */
export interface CollapsibleContentProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * 닫혀 있을 때도 DOM에 유지할지 여부
   * @default false
   */
  keepMounted?: boolean
  /**
   * CSS 클래스명
   */
  className?: string | ((state: CollapsiblePanelState) => string | undefined)
}

// =============================================================================
// Components
// =============================================================================

/**
 * Collapsible 컴포넌트
 *
 * 펼치기/접기가 가능한 컨텐츠 영역을 제공합니다.
 *
 * @example
 * <Collapsible>
 *   <CollapsibleTrigger>Toggle</CollapsibleTrigger>
 *   <CollapsibleContent>Content</CollapsibleContent>
 * </Collapsible>
 */
const Collapsible = React.forwardRef<HTMLDivElement, CollapsibleProps>(
  (
    { className, open, defaultOpen, onOpenChange, disabled, ...props },
    ref
  ) => {
    return (
      <BaseCollapsible.Root
        ref={ref}
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        disabled={disabled}
        className={(state) => {
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(customClassName)
        }}
        {...slotAttr("collapsible")}
        {...props}
      />
    )
  }
)
Collapsible.displayName = "Collapsible"

/**
 * CollapsibleTrigger 컴포넌트
 *
 * Collapsible을 열고 닫는 트리거 버튼입니다.
 */
const CollapsibleTrigger = React.forwardRef<
  HTMLButtonElement,
  CollapsibleTriggerProps
>(({ className, ...props }, ref) => {
  return (
    <BaseCollapsible.Trigger
      ref={ref}
      className={(state) => {
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(customClassName)
      }}
      {...slotAttr("collapsible-trigger")}
      {...props}
    />
  )
})
CollapsibleTrigger.displayName = "CollapsibleTrigger"

/**
 * CollapsibleContent 컴포넌트
 *
 * 펼치기/접기되는 컨텐츠 영역입니다.
 * Base UI에서는 Panel로 명명됩니다.
 */
const CollapsibleContent = React.forwardRef<
  HTMLDivElement,
  CollapsibleContentProps
>(({ className, keepMounted = false, ...props }, ref) => {
  return (
    <BaseCollapsible.Panel
      ref={ref}
      keepMounted={keepMounted}
      className={(state) => {
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(customClassName)
      }}
      {...slotAttr("collapsible-content")}
      {...props}
    />
  )
})
CollapsibleContent.displayName = "CollapsibleContent"

export { Collapsible, CollapsibleTrigger, CollapsibleContent }
