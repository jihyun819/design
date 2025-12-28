import { cn } from '@/lib/utils'

interface SectionDividerProps {
  /** 구분선 스타일 */
  variant?: 'gradient' | 'dotted' | 'icon' | 'wave'
  /** 색상 테마 */
  color?: 'rose' | 'gold' | 'subtle'
  /** 추가 클래스 */
  className?: string
}

/**
 * 섹션 구분 컴포넌트
 * 섹션 간 시각적 리듬감과 구분 제공
 */
export function SectionDivider({
  variant = 'gradient',
  color = 'rose',
  className,
}: SectionDividerProps) {
  const colors = {
    rose: {
      primary: '#B76E79',
      secondary: '#D4A5A5',
      glow: 'rgba(183, 110, 121, 0.3)',
    },
    gold: {
      primary: '#C5A572',
      secondary: '#D4B896',
      glow: 'rgba(197, 165, 114, 0.3)',
    },
    subtle: {
      primary: 'rgba(255, 255, 255, 0.1)',
      secondary: 'rgba(255, 255, 255, 0.05)',
      glow: 'transparent',
    },
  }

  const selectedColor = colors[color]

  // 그라디언트 라인
  if (variant === 'gradient') {
    return (
      <div
        className={cn('w-full h-px my-0', className)}
        style={{
          background: `linear-gradient(90deg, transparent 0%, ${selectedColor.primary} 50%, transparent 100%)`,
        }}
      />
    )
  }

  // 점선
  if (variant === 'dotted') {
    return (
      <div className={cn('w-full flex justify-center items-center gap-2 my-0', className)}>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="w-1.5 h-1.5 rounded-full"
            style={{
              backgroundColor: selectedColor.primary,
              opacity: 0.6 - i * 0.1,
            }}
          />
        ))}
      </div>
    )
  }

  // 아이콘 (별)
  if (variant === 'icon') {
    return (
      <div className={cn('w-full flex justify-center items-center gap-4 my-0', className)}>
        <div
          className="h-px flex-1 max-w-20"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${selectedColor.primary}50 100%)`,
          }}
        />
        <svg
          className="w-4 h-4"
          viewBox="0 0 24 24"
          fill={selectedColor.primary}
          style={{ opacity: 0.8 }}
        >
          <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
        </svg>
        <div
          className="h-px flex-1 max-w-20"
          style={{
            background: `linear-gradient(90deg, ${selectedColor.primary}50 0%, transparent 100%)`,
          }}
        />
      </div>
    )
  }

  // 웨이브
  if (variant === 'wave') {
    return (
      <div className={cn('w-full overflow-hidden my-0', className)}>
        <svg
          viewBox="0 0 1200 30"
          preserveAspectRatio="none"
          className="w-full h-6"
          style={{ opacity: 0.3 }}
        >
          <path
            d="M0,15 Q150,0 300,15 T600,15 T900,15 T1200,15"
            fill="none"
            stroke={selectedColor.primary}
            strokeWidth="1"
          />
        </svg>
      </div>
    )
  }

  return null
}
