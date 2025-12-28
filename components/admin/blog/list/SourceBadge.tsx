'use client'

import { Badge } from '@/components/ui-base/badge'
import { BlogSource } from '@/types/blog'

interface SourceBadgeProps {
  source: BlogSource | undefined
}

export function SourceBadge({ source }: SourceBadgeProps) {
  if (source === 'ai') {
    return (
      <Badge variant="secondary" className="bg-purple-100 text-purple-700 hover:bg-purple-100">
        🤖 AI
      </Badge>
    )
  }

  return (
    <Badge variant="outline" className="text-slate-600">
      ✏️ 수동
    </Badge>
  )
}
