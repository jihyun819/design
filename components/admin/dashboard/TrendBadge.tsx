import { TrendingUp, TrendingDown } from 'lucide-react'

interface TrendBadgeProps {
  value: number
  showIcon?: boolean
}

export function TrendBadge({ value, showIcon = true }: TrendBadgeProps) {
  if (value === 0) return null

  const isPositive = value > 0
  return (
    <span
      className={`inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${
        isPositive
          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'bg-rose-50 text-rose-700 border border-rose-200'
      }`}
    >
      {showIcon && (isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />)}
      {isPositive ? '+' : ''}{value}%
    </span>
  )
}
