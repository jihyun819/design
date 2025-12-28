import * as React from "react"

import { cn } from "@/lib/utils"

export interface InputProps extends React.ComponentProps<"input"> {
  /**
   * 테마 variant
   * - "default": 관리자 페이지용 라이트 테마
   * - "dark": 사용자 페이지용 다크 테마 (럭키베리 브랜드)
   */
  variant?: "default" | "dark"
}

function Input({ className, type, variant = "default", ...props }: InputProps) {
  const baseStyles = "h-9 w-full min-w-0 rounded-xl border px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm"

  const variantStyles = {
    default: cn(
      // 라이트 테마 (관리자)
      "bg-white text-slate-900 border-slate-300",
      "placeholder:text-slate-400 file:text-slate-900",
      "selection:bg-violet-100 selection:text-violet-900",
      "focus-visible:border-violet-500 focus-visible:ring-violet-500/50 focus-visible:ring-[3px]",
    ),
    dark: cn(
      // 다크 테마 (사용자 - 럭키베리 브랜드)
      "bg-[#0F0F1A]/60 text-[#F5EFE6] border-[#C5A572]/30",
      "placeholder:text-[#9B9BAB] file:text-[#F5EFE6]",
      "selection:bg-[#C5A572]/30 selection:text-[#F5EFE6]",
      "focus-visible:border-[#C5A572] focus-visible:ring-[#C5A572]/50 focus-visible:ring-[3px]",
    ),
  }

  return (
    <input
      type={type}
      data-slot="input"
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

export { Input }
