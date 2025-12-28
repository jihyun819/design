'use client'

import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { SectionContainer } from './common/SectionContainer'
import { SectionHeader } from './common/SectionHeader'

import type { FAQSectionProps } from '@/types/landing'
import type { FAQContent } from '@/types/landing-sections'
import { cn } from '@/lib/utils'

/**
 * FAQ 섹션 - 10문항
 * 구매 장벽 제거
 *
 * 데이터는 DB(landing_sections.faq)에서 관리
 * @param content - DB에서 가져온 FAQ 콘텐츠 (optional)
 * @param faqs - Legacy props (deprecated)
 */
export function FAQSection({ faqs, content }: FAQSectionProps & { content?: FAQContent }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  // DB content를 우선 사용, legacy props도 지원
  const faqItems = content?.items || faqs || []
  const displayFaqs = faqItems.sort((a, b) => (a.order || 0) - (b.order || 0))

  const title = content?.title || '자주 묻는 질문'
  const subtitle = content?.subtitle || 'FAQ'

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <SectionContainer background="secondary" padding="lg" maxWidth="lg">
      <SectionHeader
        title={title}
        subtitle={subtitle}
        align="center"
      />

      <div className="max-w-3xl mx-auto space-tight">
        {displayFaqs.map((faq, index) => {
          const isOpen = openIndex === index

          return (
            <div
              key={faq.id}
              className="border border-[#B76E79]/30 rounded-xl overflow-hidden hover:border-[#B76E79]/50 transition-colors"
            >
              {/* 질문 */}
              <button
                onClick={() => toggleFAQ(index)}
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${faq.id}`}
                className="w-full p-6 text-left bg-[#1A1A2E] hover:bg-[#1A1A2E]/80 transition-colors flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B76E79] focus-visible:ring-inset"
              >
                <span className="text-body font-semibold text-white break-keep">
                  {faq.question}
                </span>
                <ChevronDown
                  className={cn(
                    'size-6 text-[#B76E79] flex-shrink-0 transition-transform duration-300',
                    isOpen && 'rotate-180'
                  )}
                  aria-hidden="true"
                />
              </button>

              {/* 답변 */}
              <div
                id={`faq-answer-${faq.id}`}
                role="region"
                aria-labelledby={`faq-question-${faq.id}`}
                className={cn(
                  'overflow-hidden transition-all duration-300',
                  isOpen ? 'max-h-[1000px]' : 'max-h-0'
                )}
              >
                <div className="p-6 pt-0 bg-[#1A1A2E] text-white/80 text-body-sm break-keep whitespace-pre-line">
                  {faq.answer}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </SectionContainer>
  )
}
