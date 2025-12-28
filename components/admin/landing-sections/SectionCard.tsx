/**
 * SectionCard Component
 *
 * 개별 랜딩 섹션 카드 표시
 *
 * SOLID 원칙:
 * - S: 단일 섹션의 UI 표시만 담당
 * - O: 새로운 섹션 타입 추가 시 스타일만 확장
 */

'use client'

import Link from 'next/link'
import { GripVertical, ChevronUp, ChevronDown, Pencil } from 'lucide-react'
import { Card, CardContent } from '@/components/ui-base/card'
import { Button } from '@/components/ui-base/button'
import { Switch } from '@/components/ui-base/switch'
import { Badge } from '@/components/ui-base/badge'

import type { LandingSectionRow } from '@/types/landing-sections'
import { SECTION_REGISTRY } from '@/lib/landing-sections/registry'

/**
 * 섹션 타입별 배지 색상 매핑
 */
const SECTION_TYPE_COLORS: Record<string, string> = {
  hero: 'bg-violet-100 text-violet-700',
  content: 'bg-blue-100 text-blue-700',
  differentiators: 'bg-indigo-100 text-indigo-700',
  steps: 'bg-emerald-100 text-emerald-700',
  team: 'bg-pink-100 text-pink-700',
  testimonials: 'bg-cyan-100 text-cyan-700',
  faq: 'bg-teal-100 text-teal-700',
}

/**
 * 섹션 타입 한글명
 */
const SECTION_TYPE_LABELS: Record<string, string> = {
  hero: '히어로',
  content: '콘텐츠',
  differentiators: '차별점',
  steps: '단계',
  team: '팀',
  testimonials: '후기',
  faq: 'FAQ',
}

interface SectionCardProps {
  section: LandingSectionRow
  isFirst: boolean
  isLast: boolean
  isToggling: boolean
  isReordering: boolean
  onToggleActive: (sectionKey: string, currentActive: boolean) => void
  onMoveUp: (sectionKey: string) => void
  onMoveDown: (sectionKey: string) => void
}

export function SectionCard({
  section,
  isFirst,
  isLast,
  isToggling,
  isReordering,
  onToggleActive,
  onMoveUp,
  onMoveDown,
}: SectionCardProps) {
  // 레지스트리에서 메타데이터 가져오기
  const metadata = SECTION_REGISTRY[section.section_key]
  const icon = metadata?.icon || '📄'
  const typeColor = SECTION_TYPE_COLORS[section.section_type] || 'bg-slate-100 text-slate-700'
  const typeLabel = SECTION_TYPE_LABELS[section.section_type] || section.section_type

  return (
    <Card
      className={`
        transition-all duration-200
        ${section.is_active
          ? 'bg-white border-slate-200'
          : 'bg-slate-50 border-slate-200 opacity-60'
        }
        hover:shadow-md
      `}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          {/* Drag Handle (visual only for now) */}
          <div className="text-slate-400 cursor-grab">
            <GripVertical className="size-5" />
          </div>

          {/* Icon */}
          <div className="flex-shrink-0 text-2xl">{icon}</div>

          {/* Section Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-medium text-slate-900 truncate">
                {section.section_title}
              </h3>
              <Badge variant="secondary" className={`text-xs ${typeColor}`}>
                {typeLabel}
              </Badge>
              {!section.is_editable && (
                <Badge variant="outline" className="text-xs text-slate-500">
                  읽기전용
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <span className="font-mono">{section.section_key}</span>
              <span className="text-slate-300">|</span>
              <span>순서: {section.display_order}</span>
            </div>
            {section.section_description && (
              <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                {section.section_description}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2">
            {/* Move Up/Down */}
            <div className="flex flex-col gap-0.5">
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                disabled={isFirst || isReordering}
                onClick={() => onMoveUp(section.section_key)}
                title="위로 이동"
              >
                <ChevronUp className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="size-7"
                disabled={isLast || isReordering}
                onClick={() => onMoveDown(section.section_key)}
                title="아래로 이동"
              >
                <ChevronDown className="size-4" />
              </Button>
            </div>

            {/* Toggle Active */}
            <div className="flex flex-col items-center gap-1 px-2">
              <Switch
                checked={section.is_active}
                onCheckedChange={() => onToggleActive(section.section_key, section.is_active)}
                disabled={isToggling}
              />
              <span className="text-xs text-slate-500">
                {section.is_active ? '활성' : '비활성'}
              </span>
            </div>

            {/* Edit Button */}
            <Button
              variant="outline"
              size="sm"
              asChild
              className="text-slate-600 hover:text-slate-900"
            >
              <Link href={`/admin/landing-sections/${section.section_key}`}>
                <Pencil className="size-4 mr-1" />
                편집
              </Link>
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
