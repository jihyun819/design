"use client"

import * as React from "react"
import { Select as BaseSelect } from "@base-ui/react/select"
import type { Select as SelectNamespace } from "@base-ui/react/select"
import { cn } from "@/lib/utils"
import { Check, ChevronDown, ChevronUp } from "lucide-react"
import { slotAttr } from "./utils"

/**
 * Select 컴포넌트 State
 * Base UI의 Select 상태를 re-export
 */
export type SelectState = SelectNamespace.Root.State
export type SelectItemState = SelectNamespace.Item.State
export type SelectChangeEventDetails = SelectNamespace.Root.ChangeEventDetails

/**
 * Select Root Props
 */
export interface SelectProps<Value = string> {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * 선택된 값 (controlled)
   */
  value?: Value | null
  /**
   * 기본 선택 값 (uncontrolled)
   */
  defaultValue?: Value | null
  /**
   * 값 변경 핸들러
   */
  onValueChange?: (
    value: Value | null,
    eventDetails: SelectChangeEventDetails
  ) => void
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
  onOpenChange?: (open: boolean, eventDetails: SelectChangeEventDetails) => void
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 필수 입력 여부
   */
  required?: boolean
  /**
   * form 제출 시 사용할 name
   */
  name?: string
}

/**
 * Select Root 컴포넌트
 *
 * @example
 * <Select>
 *   <SelectTrigger>
 *     <SelectValue placeholder="Select option" />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="1">Option 1</SelectItem>
 *     <SelectItem value="2">Option 2</SelectItem>
 *   </SelectContent>
 * </Select>
 */
function Select<Value = string>({
  children,
  value,
  defaultValue,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  disabled,
  required,
  name,
  ...props
}: SelectProps<Value> & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectProps<Value>>) {
  return (
    <BaseSelect.Root<Value>
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      disabled={disabled}
      required={required}
      name={name}
      {...slotAttr("select")}
      {...props}
    >
      {children}
    </BaseSelect.Root>
  )
}
Select.displayName = "Select"

/**
 * SelectGroup Props
 */
export interface SelectGroupProps {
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
 * SelectGroup 컴포넌트
 *
 * 관련된 옵션들을 그룹화합니다.
 */
function SelectGroup({
  className,
  children,
  ...props
}: SelectGroupProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectGroupProps>) {
  return (
    <BaseSelect.Group
      className={className}
      {...slotAttr("select-group")}
      {...props}
    >
      {children}
    </BaseSelect.Group>
  )
}
SelectGroup.displayName = "SelectGroup"

/**
 * SelectValue Props
 */
export interface SelectValueProps {
  /**
   * placeholder 텍스트 (값이 선택되지 않았을 때 표시)
   */
  placeholder?: string
  /**
   * 커스텀 렌더러 (값을 받아 ReactNode를 반환)
   */
  children?: (value: unknown) => React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * SelectValue 컴포넌트
 *
 * 선택된 값을 표시합니다.
 */
const SelectValue = React.forwardRef<HTMLSpanElement, SelectValueProps>(
  ({ placeholder, children, className, ...props }, ref) => {
    return (
      <BaseSelect.Value
        ref={ref}
        className={className}
        {...slotAttr("select-value")}
        {...props}
      >
        {placeholder && !children
          ? (value: unknown) => (value != null ? String(value) : placeholder)
          : children
        }
      </BaseSelect.Value>
    )
  }
)
SelectValue.displayName = "SelectValue"

/**
 * SelectTrigger Props
 */
export interface SelectTriggerProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 사이즈 변형
   */
  size?: "sm" | "default"
}

/**
 * SelectTrigger 컴포넌트
 *
 * Select를 열고 닫는 트리거 버튼입니다.
 */
const SelectTrigger = React.forwardRef<HTMLButtonElement, SelectTriggerProps & Omit<React.ComponentPropsWithoutRef<"button">, keyof SelectTriggerProps>>(
  ({ className, size = "default", children, ...props }, ref) => {
    return (
      <BaseSelect.Trigger
        ref={ref}
        data-size={size}
        className={cn(
          "border-slate-300 data-[placeholder]:text-slate-400 [&_svg:not([class*='text-'])]:text-slate-500 focus-visible:border-violet-500 focus-visible:ring-violet-500/50 aria-invalid:ring-red-200 aria-invalid:border-red-500 flex w-fit items-center justify-between gap-2 rounded-md border bg-white text-slate-900 px-3 py-2 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className
        )}
        {...slotAttr("select-trigger")}
        {...props}
      >
        {children}
        <BaseSelect.Icon>
          <ChevronDown className="size-4 opacity-50" />
        </BaseSelect.Icon>
      </BaseSelect.Trigger>
    )
  }
)
SelectTrigger.displayName = "SelectTrigger"

/**
 * SelectContent Props
 */
export interface SelectContentProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명
   */
  className?: string
  /**
   * 정렬 방향
   */
  align?: "start" | "center" | "end"
  /**
   * 사이드 방향
   */
  side?: "top" | "bottom" | "left" | "right"
  /**
   * 사이드 오프셋
   */
  sideOffset?: number
}

/**
 * SelectContent 컴포넌트
 *
 * Select 팝업 콘텐츠입니다.
 */
function SelectContent({
  className,
  children,
  align = "start",
  side = "bottom",
  sideOffset = 4,
  ...props
}: SelectContentProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectContentProps>) {
  return (
    <BaseSelect.Portal>
      <BaseSelect.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
      >
        <BaseSelect.Popup
          className={cn(
            // Portal로 렌더링되므로 라이트 테마 강제 적용
            "admin-light bg-white text-slate-900 data-[open]:animate-in data-[closed]:animate-out data-[closed]:fade-out-0 data-[open]:fade-in-0 data-[closed]:zoom-out-95 data-[open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 relative z-50 max-h-[var(--available-height)] min-w-[8rem] overflow-x-hidden overflow-y-auto rounded-md border border-slate-200 shadow-md p-1",
            className
          )}
          {...slotAttr("select-content")}
          {...props}
        >
          <SelectScrollUpButton />
          {children}
          <SelectScrollDownButton />
        </BaseSelect.Popup>
      </BaseSelect.Positioner>
    </BaseSelect.Portal>
  )
}
SelectContent.displayName = "SelectContent"

/**
 * SelectLabel Props
 */
export interface SelectLabelProps {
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
 * SelectLabel 컴포넌트
 *
 * 그룹 라벨을 표시합니다.
 */
function SelectLabel({
  className,
  children,
  ...props
}: SelectLabelProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectLabelProps>) {
  return (
    <BaseSelect.GroupLabel
      className={cn("text-slate-500 px-2 py-1.5 text-xs", className)}
      {...slotAttr("select-label")}
      {...props}
    >
      {children}
    </BaseSelect.GroupLabel>
  )
}
SelectLabel.displayName = "SelectLabel"

/**
 * SelectItem Props
 */
export interface SelectItemProps<Value = string> {
  /**
   * 아이템 값
   */
  value: Value
  /**
   * 자식 요소 (표시될 텍스트)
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
}

/**
 * SelectItem 컴포넌트
 *
 * 개별 선택 옵션입니다.
 */
function SelectItem<Value = string>({
  className,
  children,
  value,
  disabled,
  ...props
}: SelectItemProps<Value> & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectItemProps<Value>>) {
  return (
    <BaseSelect.Item
      value={value}
      disabled={disabled}
      className={cn(
        "focus:bg-slate-100 focus:text-slate-900 data-[highlighted]:bg-slate-100 data-[highlighted]:text-slate-900 [&_svg:not([class*='text-'])]:text-slate-500 relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-none select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className
      )}
      {...slotAttr("select-item")}
      {...props}
    >
      <span className="absolute right-2 flex size-3.5 items-center justify-center">
        <BaseSelect.ItemIndicator>
          <Check className="size-4" />
        </BaseSelect.ItemIndicator>
      </span>
      <BaseSelect.ItemText>{children}</BaseSelect.ItemText>
    </BaseSelect.Item>
  )
}
SelectItem.displayName = "SelectItem"

/**
 * SelectSeparator Props
 */
export interface SelectSeparatorProps {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * SelectSeparator 컴포넌트
 *
 * 옵션 그룹 사이의 구분선입니다.
 */
function SelectSeparator({
  className,
  ...props
}: SelectSeparatorProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectSeparatorProps>) {
  return (
    <BaseSelect.Separator
      className={cn("bg-slate-200 pointer-events-none -mx-1 my-1 h-px", className)}
      {...slotAttr("select-separator")}
      {...props}
    />
  )
}
SelectSeparator.displayName = "SelectSeparator"

/**
 * SelectScrollUpButton Props
 */
export interface SelectScrollUpButtonProps {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * SelectScrollUpButton 컴포넌트
 *
 * 위로 스크롤하는 버튼입니다.
 */
function SelectScrollUpButton({
  className,
  ...props
}: SelectScrollUpButtonProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectScrollUpButtonProps>) {
  return (
    <BaseSelect.ScrollUpArrow
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...slotAttr("select-scroll-up-button")}
      {...props}
    >
      <ChevronUp className="size-4" />
    </BaseSelect.ScrollUpArrow>
  )
}
SelectScrollUpButton.displayName = "SelectScrollUpButton"

/**
 * SelectScrollDownButton Props
 */
export interface SelectScrollDownButtonProps {
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * SelectScrollDownButton 컴포넌트
 *
 * 아래로 스크롤하는 버튼입니다.
 */
function SelectScrollDownButton({
  className,
  ...props
}: SelectScrollDownButtonProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof SelectScrollDownButtonProps>) {
  return (
    <BaseSelect.ScrollDownArrow
      className={cn(
        "flex cursor-default items-center justify-center py-1",
        className
      )}
      {...slotAttr("select-scroll-down-button")}
      {...props}
    >
      <ChevronDown className="size-4" />
    </BaseSelect.ScrollDownArrow>
  )
}
SelectScrollDownButton.displayName = "SelectScrollDownButton"

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
