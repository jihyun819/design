"use client"

import * as React from "react"
import { Switch as BaseSwitch } from "@base-ui/react/switch"
import type { SwitchRootState } from "@base-ui/react/switch"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

/**
 * Switch 컴포넌트 State
 * Base UI의 SwitchRootState를 re-export
 */
export type SwitchState = SwitchRootState

/**
 * Switch 컴포넌트 Props
 *
 * Base UI의 Switch.Root를 확장하여 기존 shadcn/ui와
 * 호환되는 인터페이스를 제공합니다.
 */
export interface SwitchProps
  extends Omit<React.ComponentPropsWithRef<"span">, "className" | "onChange"> {
  /**
   * 스위치가 체크되었는지 여부 (제어 컴포넌트)
   */
  checked?: boolean
  /**
   * 스위치의 기본 체크 상태 (비제어 컴포넌트)
   */
  defaultChecked?: boolean
  /**
   * 체크 상태가 변경될 때 호출되는 콜백
   * Base UI와 호환성을 위해 두 번째 매개변수(eventDetails)는 생략
   */
  onCheckedChange?: (checked: boolean) => void
  /**
   * 비활성화 여부
   */
  disabled?: boolean
  /**
   * 읽기 전용 여부
   */
  readOnly?: boolean
  /**
   * 필수 입력 여부
   */
  required?: boolean
  /**
   * 폼 제출 시 사용할 name 속성
   */
  name?: string
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: SwitchState) => string | undefined)
}

/**
 * Switch 컴포넌트
 *
 * 토글 스위치 UI를 제공하는 접근성 컴포넌트입니다.
 * Base UI의 Switch를 래핑하여 프로젝트 스타일링을 적용합니다.
 *
 * @example
 * // 기본 사용
 * <Switch />
 *
 * @example
 * // 제어 컴포넌트
 * const [checked, setChecked] = useState(false)
 * <Switch checked={checked} onCheckedChange={setChecked} />
 *
 * @example
 * // 비제어 컴포넌트
 * <Switch defaultChecked />
 *
 * @example
 * // 비활성화
 * <Switch disabled />
 */
const Switch = React.forwardRef<HTMLElement, SwitchProps>(
  (
    {
      className,
      checked,
      defaultChecked,
      onCheckedChange,
      disabled,
      readOnly,
      required,
      name,
      ...props
    },
    ref
  ) => {
    // onCheckedChange 래퍼 - checked 값만 전달
    const handleCheckedChange = React.useCallback(
      (newChecked: boolean) => {
        onCheckedChange?.(newChecked)
      },
      [onCheckedChange]
    )

    return (
      <BaseSwitch.Root
        ref={ref}
        checked={checked}
        defaultChecked={defaultChecked}
        onCheckedChange={handleCheckedChange}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        className={(state) => {
          const baseClassName =
            // Base UI 스타일 (data-checked 사용)
            "peer inline-flex h-[1.15rem] w-8 shrink-0 items-center rounded-full border border-transparent shadow-xs transition-all outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 " +
            // checked 상태 스타일 (Base UI는 data-checked 사용)
            "data-[checked]:bg-violet-600 data-[unchecked]:bg-slate-200 " +
            // focus 스타일
            "focus-visible:border-violet-500 focus-visible:ring-violet-500/50"

          // className이 함수인 경우 state와 함께 호출
          const customClassName =
            typeof className === "function" ? className(state) : className

          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("switch")}
        {...props}
      >
        <BaseSwitch.Thumb
          className={() =>
            cn(
              "bg-white pointer-events-none block size-4 rounded-full ring-0 transition-transform",
              // Base UI는 data-checked 속성 사용
              "data-[checked]:translate-x-[calc(100%-2px)] data-[unchecked]:translate-x-0"
            )
          }
          {...slotAttr("switch-thumb")}
        />
      </BaseSwitch.Root>
    )
  }
)
Switch.displayName = "Switch"

export { Switch }
