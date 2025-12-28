'use client'

import { cn } from '@/lib/utils'
import { Loader2, Sparkles } from 'lucide-react'
import Link from 'next/link'

import type { CTAButtonProps } from '@/types/landing'

/**
 * CTA 버튼 컴포넌트 - Premium Gold Design
 * 프리미엄 골드 그라디언트 + 글로우 효과
 */
export function CTAButton({
  children,
  onClick,
  href,
  variant = 'primary',
  size = 'lg',
  loading = false,
  disabled = false,
  fullWidth = false,
  pulse = false,
  showIcon = false,
  className,
}: CTAButtonProps & { pulse?: boolean; showIcon?: boolean }) {
  const variants = {
    primary: cn(
      // 프리미엄 골드 그라디언트
      'bg-gradient-to-r from-[#D4B896] via-[#C5A572] to-[#A68B5B]',
      'text-[#0F0F1A] font-bold',
      // 글로우 효과
      'shadow-[0_4px_20px_rgba(197,165,114,0.4),0_0_40px_rgba(197,165,114,0.2)]',
      // 호버 효과
      'hover:shadow-[0_8px_30px_rgba(197,165,114,0.5),0_0_60px_rgba(197,165,114,0.3)]',
      'hover:from-[#E5C9A7] hover:via-[#D4B896] hover:to-[#B69C6C]',
      'hover:-translate-y-0.5',
      // 내부 하이라이트
      'relative overflow-hidden',
      'before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/20 before:to-transparent before:pointer-events-none',
      // 트랜지션
      'transition-all duration-300 ease-out'
    ),
    secondary: cn(
      'bg-[#1A1A2E]/80 backdrop-blur-sm',
      'text-[#D4B896] font-semibold',
      'border border-[#C5A572]/40',
      'hover:border-[#C5A572]/80 hover:bg-[#C5A572]/10',
      'hover:shadow-[0_0_20px_rgba(197,165,114,0.2)]',
      'transition-all duration-300'
    ),
    ghost: cn(
      'text-[#C5A572]',
      'hover:text-[#D4B896] hover:bg-[#C5A572]/10',
      'transition-all duration-300'
    ),
  }

  const sizes = {
    sm: 'px-5 py-2.5 text-sm min-h-[44px] rounded-xl',
    md: 'px-6 py-3 text-base min-h-[48px] rounded-xl',
    lg: 'px-8 py-4 text-lg min-h-[56px] rounded-2xl',
  }

  const baseClasses = cn(
    'font-semibold inline-flex items-center justify-center gap-2',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none',
    'active:scale-[0.98] transition-transform',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F0F1A]',
    variants[variant],
    sizes[size],
    fullWidth && 'w-full',
    pulse && variant === 'primary' && 'animate-[gold-pulse_2s_ease-in-out_infinite]',
    className
  )

  const content = (
    <>
      {loading ? (
        <Loader2 className="size-5 animate-spin" aria-hidden="true" />
      ) : showIcon && variant === 'primary' ? (
        <Sparkles className="size-5" aria-hidden="true" />
      ) : null}
      <span>{children}</span>
      {/* 샤인 효과 */}
      {variant === 'primary' && !loading && (
        <span className="absolute inset-0 overflow-hidden rounded-inherit pointer-events-none" aria-hidden="true">
          <span className="absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent" />
        </span>
      )}
    </>
  )

  if (href && !disabled && !loading) {
    return (
      <Link href={href} className={baseClasses}>
        {content}
      </Link>
    )
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={baseClasses}
    >
      {content}
    </button>
  )
}
