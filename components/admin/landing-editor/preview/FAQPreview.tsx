/**
 * FAQ Preview Component
 *
 * FAQ 섹션 미리보기
 */

'use client'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui-base/accordion'

interface FAQPreviewProps {
  faq: Array<{ question: string; answer: string }>
}

export function FAQPreview({ faq }: FAQPreviewProps) {
  // 빈 항목 필터링 (question 또는 answer가 비어있으면 표시 안함)
  const validFaq = faq.filter((item) => item.question.trim() && item.answer.trim())

  if (validFaq.length === 0) return null

  return (
    <section className="relative bg-[#0F0F1A] py-8 px-4">
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A]" />

      <div className="relative z-10">
        {/* 섹션 헤더 */}
        <div className="text-center mb-6">
          <h2
            className="text-lg font-bold text-[#F5EFE6] mb-2"
            style={{ fontFamily: "'Noto Serif KR', serif" }}
          >
            자주 묻는 질문
          </h2>
          <p className="text-xs text-[#9B9BAB]">궁금하신 점을 확인해보세요</p>
        </div>

        {/* FAQ Accordion */}
        <Accordion className="space-y-2">
          {validFaq.map((item, index) => (
            <AccordionItem
              key={index}
              value={`item-${index}`}
              className="border border-[#C5A572]/20 rounded-lg px-3 data-[state=open]:border-[#C5A572]/40 transition-colors"
            >
              <AccordionTrigger className="text-left text-xs text-[#F5EFE6] hover:text-[#D4B896] hover:no-underline py-2">
                {item.question}
              </AccordionTrigger>
              <AccordionContent className="text-xs text-[#9B9BAB] leading-relaxed pb-2">
                {item.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
