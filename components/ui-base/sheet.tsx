"use client"

import * as React from "react"
import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import type { Dialog as DialogNamespace } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import { slotAttr } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * Sheet Popup State
 */
export type SheetPopupState = DialogNamespace.Popup.State

/**
 * Sheet Backdrop State
 */
export type SheetBackdropState = DialogNamespace.Backdrop.State

/**
 * Sheet Side
 */
export type SheetSide = "top" | "right" | "bottom" | "left"

/**
 * Sheet Root Props
 */
export interface SheetProps {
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
   * 자식 요소
   */
  children?: React.ReactNode
}

/**
 * Sheet Trigger Props
 */
export interface SheetTriggerProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  className?: string
  asChild?: boolean
}

/**
 * Sheet Close Props
 */
export interface SheetCloseProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  className?: string
}

/**
 * Sheet Content Props
 */
export interface SheetContentProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  /**
   * Sheet가 나타나는 방향
   * @default "right"
   */
  side?: SheetSide
  className?: string | ((state: SheetPopupState) => string | undefined)
}

/**
 * Sheet Header Props
 */
export interface SheetHeaderProps extends React.ComponentPropsWithRef<"div"> {}

/**
 * Sheet Footer Props
 */
export interface SheetFooterProps extends React.ComponentPropsWithRef<"div"> {}

/**
 * Sheet Title Props
 */
export interface SheetTitleProps
  extends Omit<React.ComponentPropsWithRef<"h2">, "className"> {
  className?: string
}

/**
 * Sheet Description Props
 */
export interface SheetDescriptionProps
  extends Omit<React.ComponentPropsWithRef<"p">, "className"> {
  className?: string
}

// =============================================================================
// Components
// =============================================================================

/**
 * Sheet 컴포넌트
 *
 * 화면 가장자리에서 슬라이드되어 나타나는 패널입니다.
 * Dialog를 기반으로 합니다.
 */
function Sheet({ open, defaultOpen, onOpenChange, children }: SheetProps) {
  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {children}
    </BaseDialog.Root>
  )
}
Sheet.displayName = "Sheet"

/**
 * SheetTrigger 컴포넌트
 */
const SheetTrigger = React.forwardRef<HTMLButtonElement, SheetTriggerProps>(
  ({ className, asChild, children, ...props }, ref) => {
    if (asChild && React.isValidElement(children)) {
      return (
        <BaseDialog.Trigger
          ref={ref}
          {...slotAttr("sheet-trigger")}
          render={children}
          {...props}
        />
      )
    }
    return (
      <BaseDialog.Trigger
        ref={ref}
        className={cn(className)}
        {...slotAttr("sheet-trigger")}
        {...props}
      >
        {children}
      </BaseDialog.Trigger>
    )
  }
)
SheetTrigger.displayName = "SheetTrigger"

/**
 * SheetClose 컴포넌트
 */
const SheetClose = React.forwardRef<HTMLButtonElement, SheetCloseProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseDialog.Close
        ref={ref}
        className={cn(className)}
        {...slotAttr("sheet-close")}
        {...props}
      />
    )
  }
)
SheetClose.displayName = "SheetClose"

/**
 * SheetOverlay 컴포넌트 (내부용)
 */
const SheetOverlay = React.forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithRef<"div">
>(({ className, ...props }, ref) => {
  return (
    <BaseDialog.Backdrop
      ref={ref}
      className={(state) => {
        const baseClassName = cn(
          "fixed inset-0 z-50 bg-black/50",
          "data-[open]:animate-in data-[closed]:animate-out",
          "data-[closed]:fade-out-0 data-[open]:fade-in-0"
        )
        return cn(baseClassName, className)
      }}
      {...slotAttr("sheet-overlay")}
      {...props}
    />
  )
})
SheetOverlay.displayName = "SheetOverlay"

/**
 * SheetContent 컴포넌트
 */
const SheetContent = React.forwardRef<HTMLDivElement, SheetContentProps>(
  ({ className, children, side = "right", ...props }, ref) => {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
      setMounted(true)
    }, [])

    // 클라이언트 사이드에서만 렌더링
    if (!mounted || typeof window === 'undefined') {
      return null
    }

    return (
      <BaseDialog.Portal>
        <SheetOverlay />
        <BaseDialog.Popup
          ref={ref}
          className={(state) => {
            const baseClassName = cn(
              // Portal로 렌더링되므로 라이트 테마 강제 적용
              "admin-light bg-white text-slate-900",
              // Base UI 애니메이션 속성
              "data-[open]:animate-in data-[closed]:animate-out",
              // 공통 스타일
              "fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out",
              "data-[closed]:duration-300 data-[open]:duration-500",
              // Side별 스타일
              side === "right" && cn(
                "data-[closed]:slide-out-to-right data-[open]:slide-in-from-right",
                "inset-y-0 right-0 h-full w-3/4 border-l border-slate-200 sm:max-w-sm"
              ),
              side === "left" && cn(
                "data-[closed]:slide-out-to-left data-[open]:slide-in-from-left",
                "inset-y-0 left-0 h-full w-3/4 border-r border-slate-200 sm:max-w-sm"
              ),
              side === "top" && cn(
                "data-[closed]:slide-out-to-top data-[open]:slide-in-from-top",
                "inset-x-0 top-0 h-auto border-b border-slate-200"
              ),
              side === "bottom" && cn(
                "data-[closed]:slide-out-to-bottom data-[open]:slide-in-from-bottom",
                "inset-x-0 bottom-0 h-auto border-t border-slate-200"
              )
            )
            const customClassName =
              typeof className === "function" ? className(state) : className
            return cn(baseClassName, customClassName)
          }}
          {...slotAttr("sheet-content")}
          {...props}
        >
          {children}
          <BaseDialog.Close
            className={cn(
              "ring-offset-background focus:ring-ring",
              "data-[popup-open]:bg-secondary",
              "absolute top-4 right-4 rounded-xs opacity-70",
              "transition-opacity hover:opacity-100",
              "focus:ring-2 focus:ring-offset-2 focus:outline-hidden",
              "disabled:pointer-events-none"
            )}
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </BaseDialog.Close>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    )
  }
)
SheetContent.displayName = "SheetContent"

/**
 * SheetHeader 컴포넌트
 */
const SheetHeader = React.forwardRef<HTMLDivElement, SheetHeaderProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-1.5 p-4", className)}
        {...slotAttr("sheet-header")}
        {...props}
      />
    )
  }
)
SheetHeader.displayName = "SheetHeader"

/**
 * SheetFooter 컴포넌트
 */
const SheetFooter = React.forwardRef<HTMLDivElement, SheetFooterProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("mt-auto flex flex-col gap-2 p-4", className)}
        {...slotAttr("sheet-footer")}
        {...props}
      />
    )
  }
)
SheetFooter.displayName = "SheetFooter"

/**
 * SheetTitle 컴포넌트
 */
const SheetTitle = React.forwardRef<HTMLHeadingElement, SheetTitleProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseDialog.Title
        ref={ref}
        className={cn("text-foreground font-semibold", className)}
        {...slotAttr("sheet-title")}
        {...props}
      />
    )
  }
)
SheetTitle.displayName = "SheetTitle"

/**
 * SheetDescription 컴포넌트
 */
const SheetDescription = React.forwardRef<
  HTMLParagraphElement,
  SheetDescriptionProps
>(({ className, ...props }, ref) => {
  return (
    <BaseDialog.Description
      ref={ref}
      className={cn("text-slate-500 text-sm", className)}
      {...slotAttr("sheet-description")}
      {...props}
    />
  )
})
SheetDescription.displayName = "SheetDescription"

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
