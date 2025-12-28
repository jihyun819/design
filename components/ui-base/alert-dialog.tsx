"use client"

import * as React from "react"
import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog"
import type { AlertDialog as AlertDialogNamespace } from "@base-ui/react/alert-dialog"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui-base/button"
import { slotAttr } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * AlertDialog Popup State
 */
export type AlertDialogPopupState = AlertDialogNamespace.Popup.State

/**
 * AlertDialog Backdrop State
 */
export type AlertDialogBackdropState = AlertDialogNamespace.Backdrop.State

/**
 * AlertDialog Root Props
 */
export interface AlertDialogProps {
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
 * AlertDialog Trigger Props
 */
export interface AlertDialogTriggerProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  className?: string
}

/**
 * AlertDialog Portal Props
 */
export interface AlertDialogPortalProps {
  children?: React.ReactNode
  container?: HTMLElement | null
}

/**
 * AlertDialog Overlay Props
 */
export interface AlertDialogOverlayProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  className?: string | ((state: AlertDialogBackdropState) => string | undefined)
}

/**
 * AlertDialog Content Props
 */
export interface AlertDialogContentProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className"> {
  className?: string | ((state: AlertDialogPopupState) => string | undefined)
}

/**
 * AlertDialog Header Props
 */
export interface AlertDialogHeaderProps extends React.ComponentPropsWithRef<"div"> {}

/**
 * AlertDialog Footer Props
 */
export interface AlertDialogFooterProps extends React.ComponentPropsWithRef<"div"> {}

/**
 * AlertDialog Title Props
 */
export interface AlertDialogTitleProps
  extends Omit<React.ComponentPropsWithRef<"h2">, "className"> {
  className?: string
}

/**
 * AlertDialog Description Props
 */
export interface AlertDialogDescriptionProps
  extends Omit<React.ComponentPropsWithRef<"p">, "className"> {
  className?: string
}

/**
 * AlertDialog Action Props
 */
export interface AlertDialogActionProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  className?: string
}

/**
 * AlertDialog Cancel Props
 */
export interface AlertDialogCancelProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className"> {
  className?: string
}

// =============================================================================
// Components
// =============================================================================

/**
 * AlertDialog 컴포넌트
 *
 * 사용자의 입력이 필요한 중요한 알림을 표시하는 모달 다이얼로그입니다.
 */
function AlertDialog({ open, defaultOpen, onOpenChange, children }: AlertDialogProps) {
  return (
    <BaseAlertDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
    >
      {children}
    </BaseAlertDialog.Root>
  )
}
AlertDialog.displayName = "AlertDialog"

/**
 * AlertDialogTrigger 컴포넌트
 */
const AlertDialogTrigger = React.forwardRef<HTMLButtonElement, AlertDialogTriggerProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseAlertDialog.Trigger
        ref={ref}
        className={cn(className)}
        {...slotAttr("alert-dialog-trigger")}
        {...props}
      />
    )
  }
)
AlertDialogTrigger.displayName = "AlertDialogTrigger"

/**
 * AlertDialogPortal 컴포넌트
 */
function AlertDialogPortal({ children, container }: AlertDialogPortalProps) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // 클라이언트 사이드에서만 Portal 렌더링
  if (!mounted || typeof window === 'undefined') {
    return null
  }

  return (
    <BaseAlertDialog.Portal container={container}>
      {children}
    </BaseAlertDialog.Portal>
  )
}
AlertDialogPortal.displayName = "AlertDialogPortal"

/**
 * AlertDialogOverlay 컴포넌트 (Base UI의 Backdrop)
 */
const AlertDialogOverlay = React.forwardRef<HTMLDivElement, AlertDialogOverlayProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseAlertDialog.Backdrop
        ref={ref}
        className={(state) => {
          const baseClassName = cn(
            "fixed inset-0 z-50 bg-black/50",
            // Base UI 애니메이션 속성
            "data-[open]:animate-in data-[closed]:animate-out",
            "data-[closed]:fade-out-0 data-[open]:fade-in-0"
          )
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("alert-dialog-overlay")}
        {...props}
      />
    )
  }
)
AlertDialogOverlay.displayName = "AlertDialogOverlay"

/**
 * AlertDialogContent 컴포넌트 (Base UI의 Popup)
 */
const AlertDialogContent = React.forwardRef<HTMLDivElement, AlertDialogContentProps>(
  ({ className, children, ...props }, ref) => {
    const [mounted, setMounted] = React.useState(false)

    React.useEffect(() => {
      setMounted(true)
    }, [])

    // 클라이언트 사이드에서만 렌더링
    if (!mounted || typeof window === 'undefined') {
      return null
    }

    return (
      <AlertDialogPortal>
        <AlertDialogOverlay />
        <BaseAlertDialog.Viewport className="fixed inset-0 z-50 flex items-center justify-center">
          <BaseAlertDialog.Popup
            ref={ref}
            className={(state) => {
              const baseClassName = cn(
                // Portal로 렌더링되므로 라이트 테마 강제 적용
                "admin-light bg-white text-slate-900",
                // Base UI 애니메이션 속성
                "data-[open]:animate-in data-[closed]:animate-out",
                "data-[closed]:fade-out-0 data-[open]:fade-in-0",
                "data-[closed]:zoom-out-95 data-[open]:zoom-in-95",
                // 레이아웃
                "grid w-full max-w-[calc(100%-2rem)] gap-4",
                "rounded-lg border border-slate-200 p-6 shadow-lg",
                "duration-200 sm:max-w-lg"
              )
              const customClassName =
                typeof className === "function" ? className(state) : className
              return cn(baseClassName, customClassName)
            }}
            {...slotAttr("alert-dialog-content")}
            {...props}
          >
            {children}
          </BaseAlertDialog.Popup>
        </BaseAlertDialog.Viewport>
      </AlertDialogPortal>
    )
  }
)
AlertDialogContent.displayName = "AlertDialogContent"

/**
 * AlertDialogHeader 컴포넌트
 */
const AlertDialogHeader = React.forwardRef<HTMLDivElement, AlertDialogHeaderProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
        {...slotAttr("alert-dialog-header")}
        {...props}
      />
    )
  }
)
AlertDialogHeader.displayName = "AlertDialogHeader"

/**
 * AlertDialogFooter 컴포넌트
 */
const AlertDialogFooter = React.forwardRef<HTMLDivElement, AlertDialogFooterProps>(
  ({ className, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
          className
        )}
        {...slotAttr("alert-dialog-footer")}
        {...props}
      />
    )
  }
)
AlertDialogFooter.displayName = "AlertDialogFooter"

/**
 * AlertDialogTitle 컴포넌트
 */
const AlertDialogTitle = React.forwardRef<HTMLHeadingElement, AlertDialogTitleProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseAlertDialog.Title
        ref={ref}
        className={cn("text-lg font-semibold", className)}
        {...slotAttr("alert-dialog-title")}
        {...props}
      />
    )
  }
)
AlertDialogTitle.displayName = "AlertDialogTitle"

/**
 * AlertDialogDescription 컴포넌트
 */
const AlertDialogDescription = React.forwardRef<
  HTMLParagraphElement,
  AlertDialogDescriptionProps
>(({ className, ...props }, ref) => {
  return (
    <BaseAlertDialog.Description
      ref={ref}
      className={cn("text-slate-500 text-sm", className)}
      {...slotAttr("alert-dialog-description")}
      {...props}
    />
  )
})
AlertDialogDescription.displayName = "AlertDialogDescription"

/**
 * AlertDialogAction 컴포넌트
 * 확인 버튼으로 다이얼로그를 닫습니다.
 */
const AlertDialogAction = React.forwardRef<HTMLButtonElement, AlertDialogActionProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseAlertDialog.Close
        ref={ref}
        className={cn(buttonVariants(), className)}
        {...slotAttr("alert-dialog-action")}
        {...props}
      />
    )
  }
)
AlertDialogAction.displayName = "AlertDialogAction"

/**
 * AlertDialogCancel 컴포넌트
 * 취소 버튼으로 다이얼로그를 닫습니다.
 */
const AlertDialogCancel = React.forwardRef<HTMLButtonElement, AlertDialogCancelProps>(
  ({ className, ...props }, ref) => {
    return (
      <BaseAlertDialog.Close
        ref={ref}
        className={cn(buttonVariants({ variant: "outline" }), className)}
        {...slotAttr("alert-dialog-cancel")}
        {...props}
      />
    )
  }
)
AlertDialogCancel.displayName = "AlertDialogCancel"

export {
  AlertDialog,
  AlertDialogPortal,
  AlertDialogOverlay,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogAction,
  AlertDialogCancel,
}
