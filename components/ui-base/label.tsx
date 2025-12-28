"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

/**
 * Label 컴포넌트 Props
 *
 * HTML label 요소에 Base UI 스타일을 적용합니다.
 */
export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  /**
   * 추가 CSS 클래스
   */
  className?: string
  /**
   * label이 비활성화 상태인지 여부
   * 부모 group의 data-disabled 또는 peer-disabled로 자동 처리됨
   */
  disabled?: boolean
  /**
   * 테마 variant
   * - "default": 관리자 페이지용 라이트 테마
   * - "dark": 사용자 페이지용 다크 테마 (럭키베리 브랜드)
   */
  variant?: "default" | "dark"
}

/**
 * Label 컴포넌트
 *
 * form 필드에 대한 접근성을 제공하는 label 요소입니다.
 * htmlFor prop을 통해 연결된 input과 연결됩니다.
 *
 * @example
 * // 기본 사용법
 * <Label htmlFor="email">Email</Label>
 * <Input id="email" type="email" />
 *
 * @example
 * // 다크 테마 사용
 * <Label htmlFor="name" variant="dark">
 *   Name <span className="text-[#D4B896]">*</span>
 * </Label>
 */
function Label({ className, disabled, variant = "default", ...props }: LabelProps) {
  const variantStyles = {
    default: "text-slate-700",
    dark: "text-[#F5EFE6]",
  }

  return (
    <label
      {...slotAttr("label")}
      data-disabled={disabled ? "true" : undefined}
      className={cn(
        // 기본 스타일: flex, 정렬, 간격
        "flex items-center gap-2",
        // 타이포그래피: 작은 텍스트, leading-none, 중간 굵기
        "text-sm leading-none font-medium",
        // 색상: variant에 따라 결정
        variantStyles[variant],
        // 선택 방지
        "select-none",
        // 비활성화 상태 (group-data-[disabled=true] 사용)
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        // 비활성화 상태 (peer-disabled 사용 - 연결된 input이 disabled일 때)
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        // 직접 disabled prop 사용 시
        disabled && "pointer-events-none opacity-50",
        className
      )}
      {...props}
    />
  )
}

export { Label }
