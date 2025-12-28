"use client"

import * as React from "react"
import { Tabs as BaseTabs } from "@base-ui/react/tabs"

import { cn } from "@/lib/utils"
import { slotAttr } from "./utils"

/**
 * Base UI Tabs 컴포넌트
 *
 * API 구성:
 * - Tabs (Root)
 * - TabsList (List)
 * - TabsTrigger (Tab)
 * - TabsContent (Panel)
 */

// ============================================================================
// Types
// ============================================================================

type TabsProps = React.ComponentProps<typeof BaseTabs.Root> & {
  className?: string
}

type TabsListProps = React.ComponentProps<typeof BaseTabs.List> & {
  className?: string
}

type TabsTriggerProps = React.ComponentProps<typeof BaseTabs.Tab> & {
  className?: string
}

type TabsContentProps = React.ComponentProps<typeof BaseTabs.Panel> & {
  className?: string
}

// ============================================================================
// Components
// ============================================================================

function Tabs({ className, ...props }: TabsProps) {
  return (
    <BaseTabs.Root
      className={cn("flex flex-col gap-2", className)}
      {...slotAttr("tabs")}
      {...props}
    />
  )
}

function TabsList({ className, ...props }: TabsListProps) {
  return (
    <BaseTabs.List
      className={cn(
        "bg-slate-100 text-slate-500 inline-flex h-9 w-fit items-center justify-center rounded-lg p-[3px]",
        className
      )}
      {...slotAttr("tabs-list")}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: TabsTriggerProps) {
  return (
    <BaseTabs.Tab
      className={cn(
        // Base state
        "text-slate-500 inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200",
        // Focus styles
        "focus-visible:border-violet-500 focus-visible:ring-violet-500/50 focus-visible:outline-violet-500 focus-visible:ring-[3px] focus-visible:outline-1",
        // Hover state (non-active)
        "hover:text-slate-700 hover:bg-slate-200/50",
        // Active state - Base UI 1.0 uses data-active attribute (not data-selected)
        "data-[active]:bg-white data-[active]:text-violet-700 data-[active]:font-semibold data-[active]:shadow-sm data-[active]:border-violet-200",
        // Disabled state
        "disabled:pointer-events-none disabled:opacity-50",
        // SVG styles
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...slotAttr("tabs-trigger")}
      {...props}
    />
  )
}

function TabsContent({ className, ...props }: TabsContentProps) {
  return (
    <BaseTabs.Panel
      className={cn("flex-1 outline-none", className)}
      {...slotAttr("tabs-content")}
      {...props}
    />
  )
}

// ============================================================================
// Exports
// ============================================================================

export { Tabs, TabsList, TabsTrigger, TabsContent }
export type { TabsProps, TabsListProps, TabsTriggerProps, TabsContentProps }
