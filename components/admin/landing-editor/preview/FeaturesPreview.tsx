/**
 * Features Preview Component
 *
 * Features 섹션 미리보기
 */

'use client'

interface FeaturesPreviewProps {
  features: string[]
}

export function FeaturesPreview({ features }: FeaturesPreviewProps) {
  // 빈 문자열 필터링
  const validFeatures = features.filter((f) => f.trim())

  if (validFeatures.length === 0) return null

  return (
    <section className="bg-[#0F0F1A] py-8 px-4">
      <div className="space-y-3">
        {validFeatures.map((feature, index) => (
          <div
            key={index}
            className="flex items-start gap-3 p-3 bg-[#1A1A2E]/50 rounded-lg border border-[#C5A572]/20"
          >
            <div className="w-6 h-6 rounded-full bg-[#C5A572]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
              <span className="text-[#C5A572] text-xs">✓</span>
            </div>
            <p className="text-sm text-[#F5EFE6] leading-relaxed">{feature}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
