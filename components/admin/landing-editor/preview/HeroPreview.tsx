/**
 * Hero Preview Component
 *
 * Hero 섹션 미리보기
 */

'use client'

interface HeroPreviewProps {
  data: {
    title: string
    subtitle: string
    description: string
    images: string[]
  }
}

export function HeroPreview({ data }: HeroPreviewProps) {
  return (
    <section className="relative bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A] py-12 px-4 text-center">
      {/* 배경 이미지 (첫 번째만 사용) */}
      {data.images[0] && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{ backgroundImage: `url(${data.images[0]})` }}
        />
      )}

      <div className="relative z-10">
        {/* 부제 */}
        {data.subtitle && (
          <p className="text-sm text-[#D4B896] mb-2" style={{ fontFamily: "'Noto Serif KR', serif" }}>
            {data.subtitle}
          </p>
        )}

        {/* 제목 */}
        {data.title && (
          <h1
            className="text-2xl font-bold text-[#F5EFE6] mb-4 leading-tight"
            style={{ fontFamily: "'Noto Serif KR', serif" }}
          >
            {data.title}
          </h1>
        )}

        {/* 설명 */}
        {data.description && (
          <p className="text-sm text-[#F5EFE6]/80 leading-relaxed whitespace-pre-line">
            {data.description}
          </p>
        )}
      </div>
    </section>
  )
}
