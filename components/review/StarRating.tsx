'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface StarRatingProps {
  rating: number
  onRatingChange?: (rating: number) => void
  readonly?: boolean
  size?: 'sm' | 'md' | 'lg'
  showNumber?: boolean
}

export default function StarRating({
  rating,
  onRatingChange,
  readonly = false,
  size = 'md',
  showNumber = false
}: StarRatingProps) {
  const [hoverRating, setHoverRating] = useState<number | null>(null)

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8'
  }

  const handleClick = (index: number) => {
    if (!readonly && onRatingChange) {
      onRatingChange(index)
    }
  }

  const handleMouseEnter = (index: number) => {
    if (!readonly) {
      setHoverRating(index)
    }
  }

  const handleMouseLeave = () => {
    if (!readonly) {
      setHoverRating(null)
    }
  }

  const displayRating = hoverRating || rating

  return (
    <div className="flex items-center gap-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((index) => (
          <button
            key={index}
            type="button"
            onClick={() => handleClick(index)}
            onMouseEnter={() => handleMouseEnter(index)}
            onMouseLeave={handleMouseLeave}
            disabled={readonly}
            aria-label={`${index}점`}
            className={cn(
              'transition-transform p-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A572] focus-visible:ring-offset-1 focus-visible:ring-offset-[#1A1A2E]',
              !readonly && 'hover:scale-110 cursor-pointer',
              readonly && 'cursor-default'
            )}
          >
            <svg
              className={cn(
                sizeClasses[size],
                'transition-colors',
                index <= displayRating
                  ? 'fill-[#D4B896] stroke-[#C5A572]'
                  : 'fill-[#2D2D44] stroke-[#4A4A5A]'
              )}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"
              />
            </svg>
          </button>
        ))}
      </div>

      {showNumber && (
        <span className="text-sm font-medium text-[#F5EFE6]">
          {displayRating.toFixed(1)}
        </span>
      )}
    </div>
  )
}
