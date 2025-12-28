'use client'

import Link from 'next/link'
import { Button } from '@/components/ui-base/button'
import { Card } from '@/components/ui-base/card'

interface EmptyStateProps {
  icon?: string
  title: string
  description: string
  actionLabel?: string
  actionHref?: string
  onAction?: () => void
}

export default function EmptyState({
  icon = '📋',
  title,
  description,
  actionLabel,
  actionHref,
  onAction
}: EmptyStateProps) {
  return (
    <Card className="p-12 bg-[#1A1A2E] border-[#C5A572]/20">
      <div className="flex flex-col items-center justify-center text-center">
        {/* 아이콘 */}
        <div className="text-6xl mb-4 opacity-50">
          {icon}
        </div>

        {/* 제목 */}
        <h3 className="text-xl font-bold text-[#F5EFE6] mb-2">
          {title}
        </h3>

        {/* 설명 */}
        <p className="text-[#9B9BAB] mb-6 max-w-md">
          {description}
        </p>

        {/* 액션 버튼 */}
        {(actionLabel && (actionHref || onAction)) && (
          <>
            {actionHref ? (
              <Button asChild size="lg">
                <Link href={actionHref}>
                  {actionLabel}
                </Link>
              </Button>
            ) : onAction ? (
              <Button onClick={onAction} size="lg">
                {actionLabel}
              </Button>
            ) : null}
          </>
        )}
      </div>
    </Card>
  )
}
