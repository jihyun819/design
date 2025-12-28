"use client"

import * as React from "react"
import { Radio as BaseRadio } from "@base-ui/react/radio"
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group"
import type { RadioGroup as RadioGroupNamespace } from "@base-ui/react/radio-group"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

// =============================================================================
// Types
// =============================================================================

/**
 * RadioGroup State
 */
export type RadioGroupState = RadioGroupNamespace.State

/**
 * Radio State - Base UI Radio.Root의 상태 타입
 */
export interface RadioState {
  checked: boolean
  disabled: boolean
}

/**
 * RadioGroup Root Props
 */
export interface RadioGroupProps
  extends Omit<React.ComponentPropsWithRef<"div">, "className" | "defaultValue" | "value" | "onChange"> {
  /**
   * 현재 선택된 값 (controlled)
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
  /**
   * 비활성화 여부
   */
  disabled?: boolean
  /**
   * 필수 입력 여부
   */
  required?: boolean
  /**
   * 이름 (form 제출용)
   */
  name?: string
  /**
   * CSS 클래스명
   */
  className?: string | ((state: RadioGroupState) => string | undefined)
}

/**
 * RadioGroupItem Props
 */
export interface RadioGroupItemProps
  extends Omit<React.ComponentPropsWithRef<"button">, "className" | "value"> {
  /**
   * 라디오 아이템의 값
   */
  value: string
  /**
   * 비활성화 여부
   */
  disabled?: boolean
  /**
   * CSS 클래스명
   */
  className?: string | ((state: RadioState) => string | undefined)
}

// =============================================================================
// Components
// =============================================================================

/**
 * RadioGroup 컴포넌트
 *
 * 상호 배타적인 옵션 중 하나를 선택하는 라디오 버튼 그룹입니다.
 *
 * @example
 * <RadioGroup defaultValue="option1" onValueChange={(v) => console.log(v)}>
 *   <RadioGroupItem value="option1" />
 *   <RadioGroupItem value="option2" />
 * </RadioGroup>
 */
const RadioGroup = React.forwardRef<HTMLDivElement, RadioGroupProps>(
  (
    {
      className,
      value,
      defaultValue,
      onValueChange,
      disabled,
      required,
      name,
      ...props
    },
    ref
  ) => {
    // Base UI onValueChange expects different signature, wrap it
    const handleValueChange = React.useCallback(
      (val: unknown) => {
        if (onValueChange && typeof val === 'string') {
          onValueChange(val)
        }
      },
      [onValueChange]
    )

    return (
      <BaseRadioGroup
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        disabled={disabled}
        name={name}
        className={(state) => {
          const baseClassName = "grid gap-3"
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("radio-group")}
        {...(props as React.ComponentPropsWithoutRef<"div">)}
      />
    )
  }
)
RadioGroup.displayName = "RadioGroup"

/**
 * RadioGroupItem 컴포넌트
 *
 * 라디오 그룹 내의 개별 라디오 버튼입니다.
 *
 * @example
 * <RadioGroupItem value="option1" />
 */
const RadioGroupItem = React.forwardRef<HTMLButtonElement, RadioGroupItemProps>(
  ({ className, value, disabled, ...props }, ref) => {
    const baseClassName = cn(
      // 다크 테마 + 골드 색상 - 외곽 원
      "border-[#C5A572]/50",
      "focus-visible:border-[#C5A572] focus-visible:ring-[#C5A572]/50",
      "aria-invalid:ring-red-200 aria-invalid:border-red-500",
      "bg-[#0F0F1A]/60 aspect-square size-5 shrink-0 rounded-full border-2 shadow-xs",
      "transition-all duration-200 outline-none focus-visible:ring-[3px]",
      "disabled:cursor-not-allowed disabled:opacity-50",
      // 선택 시 테두리를 골드로 강조
      "data-[checked]:border-[#D4B896]",
      typeof className === "string" ? className : undefined
    )

    return (
      <BaseRadio.Root
        ref={ref}
        value={value}
        disabled={disabled}
        className={baseClassName}
        {...slotAttr("radio-group-item")}
      >
        <BaseRadio.Indicator
          className="flex items-center justify-center w-full h-full"
          {...slotAttr("radio-group-indicator")}
        >
          {/* 선택 시 내부를 확실하게 채우는 원 (외곽 원의 60% 크기) */}
          <div className="size-2.5 rounded-full bg-[#D4B896]" />
        </BaseRadio.Indicator>
      </BaseRadio.Root>
    )
  }
)
RadioGroupItem.displayName = "RadioGroupItem"

export { RadioGroup, RadioGroupItem }
