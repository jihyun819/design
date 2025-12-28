/**
 * Sample Preview Component
 *
 * 샘플 미리보기 섹션 미리보기
 */

'use client'

interface SamplePreviewProps {
  data: {
    title: string
    sections: string[]
  }
}

export function SamplePreview({ data }: SamplePreviewProps) {
  const validSections = data.sections.filter((s) => s.trim())

  if (!data.title.trim() && validSections.length === 0) return null

  return (
    <section className="bg-[#0F0F1A] py-8 px-4">
      {/* 제목 */}
      {data.title && (
        <h2
          className="text-lg font-bold text-[#F5EFE6] mb-4 text-center"
          style={{ fontFamily: "'Noto Serif KR', serif" }}
        >
          {data.title}
        </h2>
      )}

      {/* 섹션 리스트 */}
      {validSections.length > 0 && (
        <div className="space-y-2">
          {validSections.map((section, index) => (
            <div
              key={index}
              className="flex items-center gap-3 p-3 bg-[#1A1A2E]/50 rounded-lg"
            >
              <span className="text-[#C5A572] text-sm font-medium">{index + 1}</span>
              <p className="text-sm text-[#F5EFE6]">{section}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
