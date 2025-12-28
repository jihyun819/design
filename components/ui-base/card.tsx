import * as React from "react"

import { cn } from "@/lib/utils"

export interface CardProps extends React.ComponentProps<"div"> {
  /**
   * 테마 variant
   * - "default": 관리자 페이지용 라이트 테마
   * - "dark": 사용자 페이지용 다크 테마 (럭키베리 브랜드)
   */
  variant?: "default" | "dark"
}

function Card({ className, variant = "default", ...props }: CardProps) {
  const variantStyles = {
    default: "bg-white text-slate-900 border-slate-200",
    dark: "bg-[#1A1A2E] text-[#F5EFE6] border-[#C5A572]/20",
  }

  return (
    <div
      data-slot="card"
      className={cn(
        "flex flex-col gap-6 rounded-xl border py-6 shadow-sm",
        variantStyles[variant],
        className
      )}
      {...props}
    />
  )
}

export interface CardDescriptionProps extends React.ComponentProps<"div"> {
  variant?: "default" | "dark"
}

function CardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-header"
      className={cn(
        "@container/card-header grid auto-rows-min grid-rows-[auto_auto] items-start gap-2 px-6 has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6",
        className
      )}
      {...props}
    />
  )
}

function CardTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-title"
      className={cn("leading-none font-semibold", className)}
      {...props}
    />
  )
}

function CardDescription({ className, variant = "default", ...props }: CardDescriptionProps) {
  const variantStyles = {
    default: "text-slate-500",
    dark: "text-[#9B9BAB]",
  }

  return (
    <div
      data-slot="card-description"
      className={cn("text-sm", variantStyles[variant], className)}
      {...props}
    />
  )
}

function CardAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-action"
      className={cn(
        "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
        className
      )}
      {...props}
    />
  )
}

function CardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-content"
      className={cn("px-6", className)}
      {...props}
    />
  )
}

function CardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="card-footer"
      className={cn("flex items-center px-6 [.border-t]:pt-6", className)}
      {...props}
    />
  )
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
