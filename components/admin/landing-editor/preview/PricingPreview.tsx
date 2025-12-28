/**
 * Pricing Preview Component
 *
 * Pricing 섹션 미리보기
 */

'use client'

interface PricingPreviewProps {
  description: string
}

export function PricingPreview({ description }: PricingPreviewProps) {
  if (!description.trim()) return null

  return (
    <section className="bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A] py-8 px-4">
      <div className="bg-[#C5A572]/10 border border-[#C5A572]/30 rounded-lg p-4">
        <p className="text-sm text-[#F5EFE6] leading-relaxed whitespace-pre-line text-center">
          {description}
        </p>
      </div>
    </section>
  )
}
