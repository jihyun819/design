"use client"

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { cn } from "@/lib/utils"
import { Check, Circle, ChevronRight } from "lucide-react"
import { slotAttr } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * DropdownMenu Item State
 */
export interface DropdownMenuItemState {
  disabled: boolean
  highlighted: boolean
}

/**
 * DropdownMenu Content State
 */
export interface DropdownMenuContentState {
  open: boolean
  side: "top" | "right" | "bottom" | "left"
  align: "start" | "center" | "end"
}

// =============================================================================
// Root Component
// =============================================================================

export interface DropdownMenuProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * 열림/닫힘 상태 (controlled)
   */
  open?: boolean
  /**
   * 기본 열림 상태 (uncontrolled)
   */
  defaultOpen?: boolean
  /**
   * 열림/닫힘 상태 변경 핸들러
   */
  onOpenChange?: (open: boolean) => void
  /**
   * 모달 여부
   */
  modal?: boolean
}

/**
 * DropdownMenu Root 컴포넌트
 *
 * @example
 * <DropdownMenu>
 *   <DropdownMenuTrigger>Open</DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuItem>Item 1</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
function DropdownMenu({
  children,
  open,
  defaultOpen,
  onOpenChange,
  modal = true,
  ...props
}: DropdownMenuProps) {
  return (
    <Menu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      modal={modal}
      {...slotAttr("dropdown-menu")}
      {...props}
    >
      {children}
    </Menu.Root>
  )
}
DropdownMenu.displayName = "DropdownMenu"

// =============================================================================
// Trigger Component
// =============================================================================

export interface DropdownMenuTriggerProps
  extends React.ComponentPropsWithoutRef<"button"> {
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 자식 요소를 트리거로 사용
   */
  asChild?: boolean
}

/**
 * DropdownMenu Trigger 컴포넌트
 */
function DropdownMenuTrigger({
  className,
  children,
  asChild,
  ...props
}: DropdownMenuTriggerProps) {
  if (asChild && React.isValidElement(children)) {
    return (
      <Menu.Trigger
        {...slotAttr("dropdown-menu-trigger")}
        render={children}
        {...props}
      />
    )
  }
  return (
    <Menu.Trigger
      className={className}
      {...slotAttr("dropdown-menu-trigger")}
      {...props}
    >
      {children}
    </Menu.Trigger>
  )
}
DropdownMenuTrigger.displayName = "DropdownMenuTrigger"

// =============================================================================
// Portal Component
// =============================================================================

export interface DropdownMenuPortalProps {
  children?: React.ReactNode
  container?: HTMLElement | null
}

/**
 * DropdownMenu Portal 컴포넌트
 */
function DropdownMenuPortal({ children, container }: DropdownMenuPortalProps) {
  return (
    <Menu.Portal container={container} {...slotAttr("dropdown-menu-portal")}>
      {children}
    </Menu.Portal>
  )
}
DropdownMenuPortal.displayName = "DropdownMenuPortal"

// =============================================================================
// Content Component
// =============================================================================

export interface DropdownMenuContentProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 트리거로부터의 오프셋
   */
  sideOffset?: number
  /**
   * 정렬 위치
   */
  side?: "top" | "right" | "bottom" | "left"
  /**
   * 정렬 방향
   */
  align?: "start" | "center" | "end"
  /**
   * 정렬 오프셋
   */
  alignOffset?: number
}

/**
 * DropdownMenu Content 컴포넌트
 */
function DropdownMenuContent({
  className,
  sideOffset = 4,
  side = "bottom",
  align = "start",
  alignOffset = 0,
  children,
  ...props
}: DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
      >
        <Menu.Popup
          className={cn(
            // Portal로 렌더링되므로 라이트 테마 강제 적용
            "admin-light bg-white text-slate-900",
            "z-50 max-h-[var(--available-height)] min-w-[8rem]",
            "overflow-x-hidden overflow-y-auto rounded-md border border-slate-200 p-1 shadow-md",
            // 애니메이션
            "origin-[var(--transform-origin)]",
            "transition-[transform,opacity] duration-150",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className
          )}
          {...slotAttr("dropdown-menu-content")}
          {...props}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  )
}
DropdownMenuContent.displayName = "DropdownMenuContent"

// =============================================================================
// Group Component
// =============================================================================

export interface DropdownMenuGroupProps
  extends React.ComponentPropsWithoutRef<"div"> {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * DropdownMenu Group 컴포넌트
 */
function DropdownMenuGroup({
  className,
  children,
  ...props
}: DropdownMenuGroupProps) {
  return (
    <Menu.Group
      className={className}
      {...slotAttr("dropdown-menu-group")}
      {...props}
    >
      {children}
    </Menu.Group>
  )
}
DropdownMenuGroup.displayName = "DropdownMenuGroup"

// =============================================================================
// Item Component
// =============================================================================

export interface DropdownMenuItemProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DropdownMenuItemState) => string | undefined)
  /**
   * 좌측 인셋 여부
   */
  inset?: boolean
  /**
   * 변형 (기본값 또는 위험)
   */
  variant?: "default" | "destructive"
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 클릭 시 메뉴 닫기 여부
   */
  closeOnClick?: boolean
  /**
   * 클릭 핸들러
   */
  onClick?: (event: React.MouseEvent) => void
  /**
   * 자식 요소를 아이템으로 사용
   */
  asChild?: boolean
}

/**
 * DropdownMenu Item 컴포넌트
 */
function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  disabled,
  closeOnClick = true,
  onClick,
  children,
  asChild,
  ...props
}: DropdownMenuItemProps) {
  const baseClassNameFn = (state: DropdownMenuItemState) => {
    const baseClassName = cn(
      // 라이트 테마 강제 적용
      "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none",
      "[&_svg:not([class*='text-'])]:text-slate-500",
      "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
      // 상태별 스타일
      state.highlighted && "bg-slate-100 text-slate-900",
      state.disabled && "pointer-events-none opacity-50",
      // variant
      variant === "destructive" && [
        "text-red-600",
        state.highlighted && "bg-red-50 text-red-600",
        "*:[svg]:!text-red-600",
      ],
      // inset
      inset && "pl-8"
    )
    const customClassName =
      typeof className === "function" ? className(state) : className
    return cn(baseClassName, customClassName)
  }

  if (asChild && React.isValidElement(children)) {
    return (
      <Menu.Item
        disabled={disabled}
        closeOnClick={closeOnClick}
        onClick={onClick}
        data-inset={inset || undefined}
        data-variant={variant !== "default" ? variant : undefined}
        {...slotAttr("dropdown-menu-item")}
        render={children}
        {...props}
      />
    )
  }

  return (
    <Menu.Item
      disabled={disabled}
      closeOnClick={closeOnClick}
      onClick={onClick}
      className={baseClassNameFn}
      data-inset={inset || undefined}
      data-variant={variant !== "default" ? variant : undefined}
      {...slotAttr("dropdown-menu-item")}
      {...props}
    >
      {children}
    </Menu.Item>
  )
}
DropdownMenuItem.displayName = "DropdownMenuItem"

// =============================================================================
// CheckboxItem Component
// =============================================================================

export interface DropdownMenuCheckboxItemProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DropdownMenuItemState) => string | undefined)
  /**
   * 체크 상태
   */
  checked?: boolean
  /**
   * 체크 상태 변경 핸들러
   */
  onCheckedChange?: (checked: boolean) => void
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 클릭 시 메뉴 닫기 여부
   */
  closeOnClick?: boolean
}

/**
 * DropdownMenu CheckboxItem 컴포넌트
 */
function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  onCheckedChange,
  disabled,
  closeOnClick = false,
  ...props
}: DropdownMenuCheckboxItemProps) {
  return (
    <Menu.CheckboxItem
      checked={checked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      closeOnClick={closeOnClick}
      className={(state) => {
        const baseClassName = cn(
          // 라이트 테마 강제 적용
          "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-none select-none",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          state.highlighted && "bg-slate-100 text-slate-900",
          state.disabled && "pointer-events-none opacity-50"
        )
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(baseClassName, customClassName)
      }}
      {...slotAttr("dropdown-menu-checkbox-item")}
      {...props}
    >
      <Menu.CheckboxItemIndicator className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <Check className="size-4" />
      </Menu.CheckboxItemIndicator>
      {children}
    </Menu.CheckboxItem>
  )
}
DropdownMenuCheckboxItem.displayName = "DropdownMenuCheckboxItem"

// =============================================================================
// RadioGroup Component
// =============================================================================

export interface DropdownMenuRadioGroupProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "value" | "defaultValue"> {
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 선택된 값 (controlled)
   */
  value?: string
  /**
   * 기본 선택 값 (uncontrolled)
   */
  defaultValue?: string
  /**
   * 값 변경 핸들러
   */
  onValueChange?: (value: string) => void
}

/**
 * DropdownMenu RadioGroup 컴포넌트
 */
function DropdownMenuRadioGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  children,
  ...props
}: DropdownMenuRadioGroupProps) {
  return (
    <Menu.RadioGroup
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      className={className}
      {...slotAttr("dropdown-menu-radio-group")}
      {...props}
    >
      {children}
    </Menu.RadioGroup>
  )
}
DropdownMenuRadioGroup.displayName = "DropdownMenuRadioGroup"

// =============================================================================
// RadioItem Component
// =============================================================================

export interface DropdownMenuRadioItemProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DropdownMenuItemState) => string | undefined)
  /**
   * 라디오 값
   */
  value: string
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 클릭 시 메뉴 닫기 여부
   */
  closeOnClick?: boolean
}

/**
 * DropdownMenu RadioItem 컴포넌트
 */
function DropdownMenuRadioItem({
  className,
  children,
  value,
  disabled,
  closeOnClick = false,
  ...props
}: DropdownMenuRadioItemProps) {
  return (
    <Menu.RadioItem
      value={value}
      disabled={disabled}
      closeOnClick={closeOnClick}
      className={(state) => {
        const baseClassName = cn(
          // 라이트 테마 강제 적용
          "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-2 pl-8 text-sm outline-none select-none",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          state.highlighted && "bg-slate-100 text-slate-900",
          state.disabled && "pointer-events-none opacity-50"
        )
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(baseClassName, customClassName)
      }}
      {...slotAttr("dropdown-menu-radio-item")}
      {...props}
    >
      <Menu.RadioItemIndicator className="pointer-events-none absolute left-2 flex size-3.5 items-center justify-center">
        <Circle className="size-2 fill-current" />
      </Menu.RadioItemIndicator>
      {children}
    </Menu.RadioItem>
  )
}
DropdownMenuRadioItem.displayName = "DropdownMenuRadioItem"

// =============================================================================
// Label Component
// =============================================================================

export interface DropdownMenuLabelProps
  extends React.ComponentPropsWithoutRef<"div"> {
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 좌측 인셋 여부
   */
  inset?: boolean
}

/**
 * DropdownMenu Label 컴포넌트
 * Menu.GroupLabel은 Menu.Group 안에서만 사용할 수 있으므로
 * 독립적으로 사용될 때는 일반 div를 사용
 */
function DropdownMenuLabel({
  className,
  inset,
  children,
  ...props
}: DropdownMenuLabelProps) {
  return (
    <div
      className={cn(
        "px-2 py-1.5 text-sm font-medium text-slate-500",
        inset && "pl-8",
        className
      )}
      data-inset={inset || undefined}
      {...slotAttr("dropdown-menu-label")}
      {...props}
    >
      {children}
    </div>
  )
}
DropdownMenuLabel.displayName = "DropdownMenuLabel"

// =============================================================================
// Separator Component
// =============================================================================

export interface DropdownMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<"div"> {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * DropdownMenu Separator 컴포넌트
 */
function DropdownMenuSeparator({
  className,
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <Menu.Separator
      className={cn("bg-slate-200 -mx-1 my-1 h-px", className)}
      {...slotAttr("dropdown-menu-separator")}
      {...props}
    />
  )
}
DropdownMenuSeparator.displayName = "DropdownMenuSeparator"

// =============================================================================
// Shortcut Component
// =============================================================================

export interface DropdownMenuShortcutProps
  extends React.ComponentPropsWithoutRef<"span"> {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * DropdownMenu Shortcut 컴포넌트
 * 단축키 표시용
 */
function DropdownMenuShortcut({
  className,
  ...props
}: DropdownMenuShortcutProps) {
  return (
    <span
      className={cn(
        // 라이트 테마 강제 적용
        "text-slate-500 ml-auto text-xs tracking-widest",
        className
      )}
      {...slotAttr("dropdown-menu-shortcut")}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = "DropdownMenuShortcut"

// =============================================================================
// Sub Menu Components
// =============================================================================

export interface DropdownMenuSubProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * 열림/닫힘 상태 (controlled)
   */
  open?: boolean
  /**
   * 기본 열림 상태 (uncontrolled)
   */
  defaultOpen?: boolean
  /**
   * 열림/닫힘 상태 변경 핸들러
   */
  onOpenChange?: (open: boolean) => void
}

/**
 * DropdownMenu Sub 컴포넌트 (서브메뉴 루트)
 */
function DropdownMenuSub({
  children,
  open,
  defaultOpen,
  onOpenChange,
  ...props
}: DropdownMenuSubProps) {
  return (
    <Menu.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      {...slotAttr("dropdown-menu-sub")}
      {...props}
    >
      {children}
    </Menu.Root>
  )
}
DropdownMenuSub.displayName = "DropdownMenuSub"

export interface DropdownMenuSubTriggerProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: DropdownMenuItemState) => string | undefined)
  /**
   * 좌측 인셋 여부
   */
  inset?: boolean
  /**
   * 비활성화 상태
   */
  disabled?: boolean
}

/**
 * DropdownMenu SubTrigger 컴포넌트
 */
function DropdownMenuSubTrigger({
  className,
  inset,
  disabled,
  children,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <Menu.SubmenuTrigger
      disabled={disabled}
      className={(state) => {
        const baseClassName = cn(
          // 라이트 테마 강제 적용
          "[&_svg:not([class*='text-'])]:text-slate-500",
          "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-none select-none",
          "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          state.highlighted && "bg-slate-100 text-slate-900",
          state.disabled && "pointer-events-none opacity-50",
          inset && "pl-8"
        )
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(baseClassName, customClassName)
      }}
      data-inset={inset || undefined}
      {...slotAttr("dropdown-menu-sub-trigger")}
      {...props}
    >
      {children}
      <ChevronRight className="ml-auto size-4" />
    </Menu.SubmenuTrigger>
  )
}
DropdownMenuSubTrigger.displayName = "DropdownMenuSubTrigger"

export interface DropdownMenuSubContentProps
  extends Omit<React.ComponentPropsWithoutRef<"div">, "className"> {
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 트리거로부터의 오프셋
   */
  sideOffset?: number
}

/**
 * DropdownMenu SubContent 컴포넌트
 */
function DropdownMenuSubContent({
  className,
  sideOffset = 2,
  children,
  ...props
}: DropdownMenuSubContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner side="right" align="start" sideOffset={sideOffset}>
        <Menu.Popup
          className={cn(
            // Portal로 렌더링되므로 라이트 테마 강제 적용
            "admin-light bg-white text-slate-900",
            "z-50 min-w-[8rem] overflow-hidden rounded-md border border-slate-200 p-1 shadow-lg",
            // 애니메이션
            "origin-[var(--transform-origin)]",
            "transition-[transform,opacity] duration-150",
            "data-[starting-style]:scale-95 data-[starting-style]:opacity-0",
            "data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className
          )}
          {...slotAttr("dropdown-menu-sub-content")}
          {...props}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  )
}
DropdownMenuSubContent.displayName = "DropdownMenuSubContent"

// =============================================================================
// Exports
// =============================================================================

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
