"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { Dialog as BaseDialog } from "@base-ui/react/dialog"
import type { Dialog as DialogNamespace } from "@base-ui/react/dialog"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"
import { slotAttr } from "./utils"

/**
 * Dialog Popup State
 * Base UI의 Dialog.Popup.State를 re-export
 */
export type DialogPopupState = DialogNamespace.Popup.State

/**
 * Dialog Backdrop State
 * Base UI의 Dialog.Backdrop.State를 re-export
 */
export type DialogBackdropState = DialogNamespace.Backdrop.State

// =============================================================================
// Dialog Root
// =============================================================================

/**
 * Dialog Root Props
 */
export interface DialogProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * 다이얼로그 열림 상태 (controlled)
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
   * 모달 여부 (기본: true)
   * - true: 배경 스크롤 잠금, 포커스 트랩
   * - false: 배경과 상호작용 가능
   * - 'trap-focus': 포커스만 트랩, 스크롤은 허용
   */
  modal?: boolean | 'trap-focus'
  /**
   * 외부 클릭으로 닫기 비활성화 (기본: false)
   */
  disablePointerDismissal?: boolean
}

/**
 * Dialog Root 컴포넌트
 *
 * 다이얼로그 컨테이너입니다.
 * Base UI의 Dialog.Root를 래핑합니다.
 *
 * @example
 * <Dialog open={open} onOpenChange={setOpen}>
 *   <DialogTrigger>Open</DialogTrigger>
 *   <DialogContent>
 *     <DialogHeader>
 *       <DialogTitle>Title</DialogTitle>
 *       <DialogDescription>Description</DialogDescription>
 *     </DialogHeader>
 *     <DialogFooter>
 *       <Button>Close</Button>
 *     </DialogFooter>
 *   </DialogContent>
 * </Dialog>
 */
function Dialog({
  children,
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  disablePointerDismissal = false,
  ...props
}: DialogProps) {
  return (
    <BaseDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      modal={modal}
      disablePointerDismissal={disablePointerDismissal}
      {...slotAttr("dialog")}
      {...props}
    >
      {children}
    </BaseDialog.Root>
  )
}
Dialog.displayName = "Dialog"

// =============================================================================
// Dialog Trigger
// =============================================================================

/**
 * Dialog Trigger Props
 */
export interface DialogTriggerProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 자식 요소를 트리거로 사용
   */
  asChild?: boolean
}

/**
 * Dialog Trigger 컴포넌트
 *
 * 다이얼로그를 여는 트리거 버튼입니다.
 */
function DialogTrigger({
  className,
  children,
  disabled,
  asChild,
  ...props
}: DialogTriggerProps & Omit<React.ComponentPropsWithoutRef<"button">, keyof DialogTriggerProps>) {
  if (asChild && React.isValidElement(children)) {
    return (
      <BaseDialog.Trigger
        disabled={disabled}
        {...slotAttr("dialog-trigger")}
        render={children}
        {...props}
      />
    )
  }
  return (
    <BaseDialog.Trigger
      className={className}
      disabled={disabled}
      {...slotAttr("dialog-trigger")}
      {...props}
    >
      {children}
    </BaseDialog.Trigger>
  )
}
DialogTrigger.displayName = "DialogTrigger"

// =============================================================================
// Dialog Portal
// =============================================================================

/**
 * Dialog Portal Props
 */
export interface DialogPortalProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * 포털이 렌더링될 컨테이너
   */
  container?: HTMLElement | null | React.RefObject<HTMLElement | null>
  /**
   * 닫힌 상태에서도 DOM에 유지할지 여부
   */
  keepMounted?: boolean
}

/**
 * Dialog Portal 컴포넌트
 *
 * 다이얼로그를 DOM 트리 외부에 렌더링합니다.
 */
function DialogPortal({
  children,
  container,
  keepMounted,
  ...props
}: DialogPortalProps) {
  const [mounted, setMounted] = React.useState(false)
  const [portalElement, setPortalElement] = React.useState<HTMLElement | null>(null)

  React.useEffect(() => {
    setMounted(true)
    
    // Portal 대상 element 설정
    if (container) {
      if ('current' in container) {
        setPortalElement(container.current)
      } else {
        setPortalElement(container)
      }
    } else if (typeof document !== 'undefined') {
      setPortalElement(document.body)
    }
  }, [container])

  // 클라이언트 사이드에서만 Portal 렌더링
  if (!mounted || typeof window === 'undefined' || !portalElement) {
    return null
  }

  // React Portal 사용 (BaseDialog.Portal 대신)
  return createPortal(
    <div {...slotAttr("dialog-portal")} {...props}>
      {children}
    </div>,
    portalElement
  )
}
DialogPortal.displayName = "DialogPortal"

// =============================================================================
// Dialog Close
// =============================================================================

/**
 * Dialog Close Props
 */
export interface DialogCloseProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Dialog Close 컴포넌트
 *
 * 다이얼로그를 닫는 버튼입니다.
 */
function DialogClose({
  className,
  children,
  ...props
}: DialogCloseProps & Omit<React.ComponentPropsWithoutRef<"button">, keyof DialogCloseProps>) {
  return (
    <BaseDialog.Close
      className={className}
      {...slotAttr("dialog-close")}
      {...props}
    >
      {children}
    </BaseDialog.Close>
  )
}
DialogClose.displayName = "DialogClose"

// =============================================================================
// Dialog Overlay (Backdrop)
// =============================================================================

/**
 * Dialog Overlay Props
 */
export interface DialogOverlayProps {
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DialogBackdropState) => string | undefined)
}

/**
 * Dialog Overlay 컴포넌트
 *
 * 다이얼로그 배경 오버레이입니다.
 * Base UI의 Dialog.Backdrop을 래핑합니다.
 */
function DialogOverlay({
  className,
  ...props
}: DialogOverlayProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof DialogOverlayProps>) {
  return (
    <BaseDialog.Backdrop
      className={(state) => {
        const baseClassName =
          "fixed inset-0 z-50 bg-black/50 transition-opacity data-[ending-style]:opacity-0 data-[starting-style]:opacity-0"
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(baseClassName, customClassName)
      }}
      {...slotAttr("dialog-overlay")}
      {...props}
    />
  )
}
DialogOverlay.displayName = "DialogOverlay"

// =============================================================================
// Dialog Content
// =============================================================================

/**
 * Dialog variant 타입
 * - default: 라이트 테마 (관리자 페이지용)
 * - dark: 다크 테마 (사용자 페이지용 - 럭키베리 다크 테마)
 */
export type DialogVariant = "default" | "dark"

/**
 * Dialog Content Props
 */
export interface DialogContentProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DialogPopupState) => string | undefined)
  /**
   * 닫기 버튼 표시 여부 (기본: true)
   */
  showCloseButton?: boolean
  /**
   * Dialog 테마 variant
   * - default: 라이트 테마 (관리자 페이지)
   * - dark: 다크 테마 (사용자 페이지)
   */
  variant?: DialogVariant
}

/**
 * variant별 스타일 정의
 */
const dialogVariantStyles: Record<DialogVariant, {
  content: string
  closeButton: string
}> = {
  default: {
    // 라이트 테마 (관리자 페이지)
    content: "admin-light bg-white text-slate-900 border-slate-200",
    closeButton: "ring-offset-white focus:ring-violet-500 text-slate-900",
  },
  dark: {
    // 다크 테마 (사용자 페이지 - 럭키베리)
    content: "bg-[#1A1A2E] text-[#F5EFE6] border-[#C5A572]/30",
    closeButton: "ring-offset-[#1A1A2E] focus:ring-[#C5A572] text-[#F5EFE6]",
  },
}

/**
 * Dialog Content 컴포넌트
 *
 * 다이얼로그 콘텐츠 컨테이너입니다.
 * Portal, Overlay, Close 버튼을 포함합니다.
 *
 * @example
 * // 라이트 테마 (관리자 페이지)
 * <DialogContent>내용</DialogContent>
 *
 * @example
 * // 다크 테마 (사용자 페이지)
 * <DialogContent variant="dark">내용</DialogContent>
 */
function DialogContent({
  className,
  children,
  showCloseButton = true,
  variant = "default",
  ...props
}: DialogContentProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof DialogContentProps>) {
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  // 클라이언트 사이드에서만 렌더링
  if (!mounted || typeof window === 'undefined') {
    return null
  }

  const variantStyles = dialogVariantStyles[variant]

  return (
    <BaseDialog.Portal>
      <DialogOverlay />
      <BaseDialog.Popup
        className={(state) => {
          const baseClassName =
            // 공통 레이아웃 스타일
            "fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg sm:max-w-lg transition-all duration-200 data-[ending-style]:scale-95 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0"
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, variantStyles.content, customClassName)
        }}
        {...slotAttr("dialog-content")}
        {...props}
      >
        {children}
        {showCloseButton && (
          <BaseDialog.Close
            className={cn(
              "absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              variantStyles.closeButton
            )}
            {...slotAttr("dialog-close")}
          >
            <X className="size-4" />
            <span className="sr-only">Close</span>
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  )
}
DialogContent.displayName = "DialogContent"

// =============================================================================
// Dialog Header
// =============================================================================

/**
 * Dialog Header Props
 */
export interface DialogHeaderProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Dialog Header 컴포넌트
 *
 * 다이얼로그 상단 영역입니다.
 * Title과 Description을 포함합니다.
 */
function DialogHeader({
  className,
  children,
  ...props
}: DialogHeaderProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof DialogHeaderProps>) {
  return (
    <div
      className={cn("flex flex-col gap-2 text-center sm:text-left", className)}
      {...slotAttr("dialog-header")}
      {...props}
    >
      {children}
    </div>
  )
}
DialogHeader.displayName = "DialogHeader"

// =============================================================================
// Dialog Footer
// =============================================================================

/**
 * Dialog Footer Props
 */
export interface DialogFooterProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Dialog Footer 컴포넌트
 *
 * 다이얼로그 하단 영역입니다.
 * 액션 버튼들을 포함합니다.
 */
function DialogFooter({
  className,
  children,
  ...props
}: DialogFooterProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof DialogFooterProps>) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      )}
      {...slotAttr("dialog-footer")}
      {...props}
    >
      {children}
    </div>
  )
}
DialogFooter.displayName = "DialogFooter"

// =============================================================================
// Dialog Title
// =============================================================================

/**
 * Dialog Title Props
 */
export interface DialogTitleProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Dialog Title 컴포넌트
 *
 * 다이얼로그 제목입니다.
 */
function DialogTitle({
  className,
  children,
  ...props
}: DialogTitleProps & Omit<React.ComponentPropsWithoutRef<"h2">, keyof DialogTitleProps>) {
  return (
    <BaseDialog.Title
      className={cn("text-lg leading-none font-semibold", className)}
      {...slotAttr("dialog-title")}
      {...props}
    >
      {children}
    </BaseDialog.Title>
  )
}
DialogTitle.displayName = "DialogTitle"

// =============================================================================
// Dialog Description
// =============================================================================

/**
 * Dialog Description Props
 */
export interface DialogDescriptionProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Dialog Description 컴포넌트
 *
 * 다이얼로그 설명입니다.
 */
function DialogDescription({
  className,
  children,
  ...props
}: DialogDescriptionProps & Omit<React.ComponentPropsWithoutRef<"p">, keyof DialogDescriptionProps>) {
  return (
    <BaseDialog.Description
      className={cn("text-slate-500 text-sm", className)}
      {...slotAttr("dialog-description")}
      {...props}
    >
      {children}
    </BaseDialog.Description>
  )
}
DialogDescription.displayName = "DialogDescription"

// =============================================================================
// Exports
// =============================================================================

export {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogClose,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
}
