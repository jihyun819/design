"use client"

import * as React from "react"
import { Accordion as BaseAccordion } from "@base-ui/react/accordion"
import type { Accordion as AccordionNamespace } from "@base-ui/react/accordion"
import { cn } from "@/lib/utils"
import { ChevronDown } from "lucide-react"
import { slotAttr } from "./utils"

/**
 * Accordion Item State
 * Base UI의 Accordion.Item.State를 re-export
 */
export type AccordionItemState = AccordionNamespace.Item.State

/**
 * Accordion Root Props
 */
export interface AccordionProps {
  /**
   * 자식 요소 (AccordionItem들)
   */
  children?: React.ReactNode
  /**
   * 열린 아이템 값 (controlled)
   * single 모드: number | string | null
   * multiple 모드: (number | string)[]
   */
  value?: number | string | null | (number | string)[]
  /**
   * 기본 열린 아이템 값 (uncontrolled)
   */
  defaultValue?: number | string | null | (number | string)[]
  /**
   * 값 변경 핸들러
   */
  onValueChange?: (value: (number | string)[]) => void
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * 방향
   */
  orientation?: "horizontal" | "vertical"
  /**
   * CSS 클래스명
   */
  className?: string
}

/**
 * Accordion Root 컴포넌트
 *
 * 아코디언 컨테이너입니다.
 * Base UI의 Accordion.Root를 래핑합니다.
 *
 * @example
 * <Accordion type="single" collapsible>
 *   <AccordionItem value="item-1">
 *     <AccordionTrigger>제목</AccordionTrigger>
 *     <AccordionContent>내용</AccordionContent>
 *   </AccordionItem>
 * </Accordion>
 */
function Accordion({
  className,
  children,
  value,
  defaultValue,
  onValueChange,
  disabled,
  orientation = "vertical",
  ...props
}: AccordionProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof AccordionProps>) {
  return (
    <BaseAccordion.Root
      value={value as (number | string)[] | undefined}
      defaultValue={defaultValue as (number | string)[] | undefined}
      onValueChange={onValueChange}
      disabled={disabled}
      orientation={orientation}
      className={className}
      {...slotAttr("accordion")}
      {...props}
    >
      {children}
    </BaseAccordion.Root>
  )
}
Accordion.displayName = "Accordion"

/**
 * Accordion Item Props
 */
export interface AccordionItemProps {
  /**
   * 아이템 식별 값
   */
  value?: string | number
  /**
   * 자식 요소 (Trigger, Content)
   */
  children?: React.ReactNode
  /**
   * 비활성화 상태
   */
  disabled?: boolean
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: AccordionItemState) => string | undefined)
}

/**
 * Accordion Item 컴포넌트
 *
 * 개별 아코디언 아이템입니다.
 */
function AccordionItem({
  className,
  children,
  value,
  disabled,
  ...props
}: AccordionItemProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof AccordionItemProps>) {
  return (
    <BaseAccordion.Item
      value={value}
      disabled={disabled}
      className={(state) => {
        const baseClassName = "border-b last:border-b-0"
        const customClassName =
          typeof className === "function" ? className(state) : className
        return cn(baseClassName, customClassName)
      }}
      {...slotAttr("accordion-item")}
      {...props}
    >
      {children}
    </BaseAccordion.Item>
  )
}
AccordionItem.displayName = "AccordionItem"

/**
 * Accordion Trigger Props
 */
export interface AccordionTriggerProps {
  /**
   * 자식 요소
   */
  children?: React.ReactNode
  /**
   * CSS 클래스명 (문자열 또는 상태 기반 함수)
   */
  className?: string | ((state: AccordionItemState) => string | undefined)
}

/**
 * Accordion Trigger 컴포넌트
 *
 * 아코디언을 열고 닫는 트리거 버튼입니다.
 */
function AccordionTrigger({
  className,
  children,
  ...props
}: AccordionTriggerProps & Omit<React.ComponentPropsWithoutRef<"button">, keyof AccordionTriggerProps>) {
  return (
    <BaseAccordion.Header className="flex">
      <BaseAccordion.Trigger
        className={(state) => {
          const baseClassName =
            "focus-visible:border-violet-500 focus-visible:ring-violet-500/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50"
          const customClassName =
            typeof className === "function" ? className(state) : className
          return cn(baseClassName, customClassName)
        }}
        {...slotAttr("accordion-trigger")}
        {...props}
      >
        {children}
        <ChevronDown
          className="text-slate-500 pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200 [[data-panel-open]_&]:rotate-180"
        />
      </BaseAccordion.Trigger>
    </BaseAccordion.Header>
  )
}
AccordionTrigger.displayName = "AccordionTrigger"

/**
 * Accordion Content Props
 */
export interface AccordionContentProps {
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
 * Accordion Content 컴포넌트
 *
 * 아코디언 패널 콘텐츠입니다.
 */
function AccordionContent({
  className,
  children,
  ...props
}: AccordionContentProps & Omit<React.ComponentPropsWithoutRef<"div">, keyof AccordionContentProps>) {
  return (
    <BaseAccordion.Panel
      className="overflow-hidden text-sm data-[ending-style]:animate-accordion-up data-[starting-style]:animate-accordion-down"
      {...slotAttr("accordion-content")}
      {...props}
    >
      <div className={cn("pt-0 pb-4", className)}>{children}</div>
    </BaseAccordion.Panel>
  )
}
AccordionContent.displayName = "AccordionContent"

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
