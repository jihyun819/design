import { TrendBadge } from './TrendBadge'

type StatVariant = 'default' | 'primary' | 'success' | 'warning'

interface StatItemProps {
  icon: React.ElementType
  label: string
  value: string | number
  subValue?: string
  trend?: number
  variant?: StatVariant
  warning?: boolean
}

const styles: Record<StatVariant, {
  bg: string
  border: string
  iconBg: string
  iconColor: string
  valueColor: string
}> = {
  default: {
    bg: 'bg-slate-50',
    border: 'border-slate-100',
    iconBg: 'bg-slate-100',
    iconColor: 'text-slate-600',
    valueColor: 'text-slate-900',
  },
  primary: {
    bg: 'bg-indigo-50',
    border: 'border-indigo-100',
    iconBg: 'bg-indigo-100',
    iconColor: 'text-indigo-600',
    valueColor: 'text-indigo-900',
  },
  success: {
    bg: 'bg-emerald-50',
    border: 'border-emerald-100',
    iconBg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
    valueColor: 'text-emerald-900',
  },
  warning: {
    bg: 'bg-amber-50',
    border: 'border-amber-100',
    iconBg: 'bg-amber-100',
    iconColor: 'text-amber-600',
    valueColor: 'text-amber-900',
  },
}

export function StatItem({
  icon: Icon,
  label,
  value,
  subValue,
  trend,
  variant = 'default',
  warning = false,
}: StatItemProps) {
  const s = styles[variant]

  return (
    <div className={`flex items-center gap-3 p-4 rounded-xl ${s.bg} border ${s.border} transition-all hover:shadow-sm`}>
      <div className={`h-11 w-11 rounded-xl ${s.iconBg} flex items-center justify-center flex-shrink-0`}>
        <Icon className={`size-5 ${s.iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className={`text-2xl font-bold ${s.valueColor}`}>{value}</p>
          {warning && <span className="size-2 rounded-full bg-amber-500 animate-pulse" />}
          {trend !== undefined && <TrendBadge value={trend} />}
        </div>
        <p className="text-xs text-slate-500 truncate">{label}</p>
        {subValue && <p className="text-[10px] text-slate-400 mt-0.5">{subValue}</p>}
      </div>
    </div>
  )
}
