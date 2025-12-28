import { TrendingUp, TrendingDown, LucideIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui-base/card'
import { cn } from '@/lib/utils'

// Lucide 아이콘 컴포넌트 타입
type IconComponent = LucideIcon

interface StatsCardProps {
  title: string
  value: string | number
  description?: string
  icon?: IconComponent
  trend?: {
    value: number
    isPositive: boolean
  }
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger'
}

export function StatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  variant = 'default'
}: StatsCardProps) {
  const variantStyles = {
    default: 'border-slate-200 bg-white',
    primary: 'border-violet-100 bg-gradient-to-br from-violet-50 to-white',
    success: 'border-emerald-100 bg-gradient-to-br from-emerald-50 to-white',
    warning: 'border-yellow-100 bg-gradient-to-br from-yellow-50 to-white',
    danger: 'border-red-100 bg-gradient-to-br from-red-50 to-white',
  }

  const iconStyles = {
    default: 'bg-slate-100 text-slate-600',
    primary: 'bg-violet-100 text-violet-600',
    success: 'bg-emerald-100 text-emerald-600',
    warning: 'bg-yellow-100 text-yellow-600',
    danger: 'bg-red-100 text-red-600',
  }

  return (
    <Card className={cn(
      'relative overflow-hidden border shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5',
      variantStyles[variant]
    )}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-500">{title}</p>
            <p className="text-3xl font-bold tracking-tight text-slate-900">{value}</p>
            {description && (
              <p className="text-xs text-slate-400">{description}</p>
            )}
          </div>
          {Icon && (
            <div className={cn('rounded-xl p-3', iconStyles[variant])}>
              <Icon className="size-5" />
            </div>
          )}
        </div>
        {trend && (
          <div className="mt-4 flex items-center gap-2">
            <div className={cn(
              'flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
              trend.isPositive
                ? 'bg-emerald-100 text-emerald-700'
                : 'bg-red-100 text-red-700'
            )}>
              {trend.isPositive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {Math.abs(trend.value)}%
            </div>
            <span className="text-xs text-slate-400">vs 지난 주</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
