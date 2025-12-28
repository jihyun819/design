"use client"

import * as React from "react"
import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox"
import type { Checkbox as CheckboxNamespace } from "@base-ui/react/checkbox"
import { cn } from "@/lib/utils"
import { Check } from "lucide-react"
import { slotAttr } from "./utils"

/**
 * Checkbox 컴포넌트 State
 * Base UI의 Checkbox.Root.State를 re-export
 */
export type CheckboxState = CheckboxNamespace.Root.State

/**
 * Checkbox 컴포넌트 Props
 *
 * Base UI의 Checkbox.Root.Props를 확장하여 기존 shadcn/ui와
 * 호환되는 인터페이스를 제공합니다.
 */
export interface CheckboxProps {
  /**
   * 체크 상태 (controlled)
   */
  checked?: boolean
  /**
   * 기본 체크 상태 (uncontrolled)
   */
  defaultChecked?: boolean
  /**
   * 체크 상태 변경 핸들러
   */
  onCheckedChange?: (
    checked: boolean,
    eventDetails: CheckboxNamespace.Root.ChangeEventDetails
  ) => void
  /**
   * 불확정 상태 (부분 선택)
   */
  indeterminate?: boolean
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
  /**
   * form 제출 시 사용할 value
   */
  value?: string
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: CheckboxState) => string | undefined)
  /**
   * aria-label
   */
  "aria-label"?: string
  /**
   * aria-labelledby
   */
  "aria-labelledby"?: string
  /**
   * aria-describedby
   */
  "aria-describedby"?: string
  /**
   * id 속성
   */
  id?: string
}

/**
 * Checkbox 컴포넌트
 *
 * 체크박스 입력 컴포넌트입니다.
 * Base UI의 Checkbox를 래핑하여 프로젝트 스타일링을 적용합니다.
 *
 * @example
 * // 기본 사용
 * <Checkbox />
 *
 * @example
 * // Controlled
 * <Checkbox checked={isChecked} onCheckedChange={setIsChecked} />
 *
 * @example
 * // With label
 * <label className="flex items-center gap-2">
 *   <Checkbox />
 *   <span>동의합니다</span>
 * </label>
 */
const Checkbox = React.forwardRef<HTMLButtonElement, CheckboxProps>(
  (
    {
      className,
      checked,
      defaultChecked,
      onCheckedChange,
      indeterminate,
      disabled,
      required,
      name,
      value,
      id,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      "aria-describedby": ariaDescribedby,
    },
    ref
  ) => {
    return (
      <BaseCheckbox.Root
        ref={ref}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        indeterminate={indeterminate}
        disabled={disabled}
        required={required}
        name={name}
        value={value}
        id={id}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledby}
        aria-describedby={ariaDescribedby}
        className={(state) => {
          const baseClassName =
            "peer border-slate-300 bg-white data-[checked]:bg-violet-600 data-[checked]:text-white data-[checked]:border-violet-600 focus-visible:border-violet-500 focus-visible:ring-violet-500/50 aria-invalid:ring-red-200 aria-invalid:border-red-500 size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50"

          // className이 함수인 경우 state와 함께 호출
          const customClassName =
            typeof className === "function" ? className(state) : className

          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("checkbox")}
      >
        <BaseCheckbox.Indicator
          className="grid place-content-center text-current transition-none"
          {...slotAttr("checkbox-indicator")}
        >
          <Check className="size-3.5" />
        </BaseCheckbox.Indicator>
      </BaseCheckbox.Root>
    )
  }
)
Checkbox.displayName = "Checkbox"

export { Checkbox }
