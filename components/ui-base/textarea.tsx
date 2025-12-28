import * as React from "react"

import { cn } from "@/lib/utils"

export interface TextareaProps extends React.ComponentProps<"textarea"> {
  /**
   * 테마 variant
   * - "default": 관리자 페이지용 라이트 테마
   * - "dark": 사용자 페이지용 다크 테마 (럭키베리 브랜드)
   */
  variant?: "default" | "dark"
}

function Textarea({ className, variant = "default", ...props }: TextareaProps) {
  const baseStyles = "flex field-sizing-content min-h-16 w-full rounded-md border px-3 py-2 text-base shadow-xs transition-[color,box-shadow] outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"

  const variantStyles = {
    default: cn(
      // 라이트 테마 (관리자)
      "bg-white text-slate-900 border-slate-300",
      "placeholder:text-slate-400",
      "focus-visible:border-violet-500 focus-visible:ring-violet-500/50",
    ),
    dark: cn(
      // 다크 테마 (사용자 - 럭키베리 브랜드)
      "bg-[#0F0F1A]/60 text-[#F5EFE6] border-[#C5A572]/30",
      "placeholder:text-[#9B9BAB]",
      "focus-visible:border-[#C5A572] focus-visible:ring-[#C5A572]/50",
    ),
  }

  return (
    <textarea
      data-slot="textarea"
      className={cn(
        baseStyles,
        variantStyles[variant],
        "aria-invalid:ring-red-200 aria-invalid:border-red-500",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
