'use client'

/**
 * SEO Checker Display Component
 *
 * 블로그 에디터에서 실시간 SEO 최적화 점수를 표시
 *
 * Features:
 * - 전체 점수 및 등급 표시
 * - 카테고리별 체크 항목 그룹화
 * - Pass/Warning/Fail 상태별 시각적 구분
 * - 개별 항목 클릭 시 해당 필드로 포커스
 *
 * SOLID 원칙:
 * - S (Single Responsibility): SEO 체크 결과 UI 표시만 담당
 * - O (Open/Closed): Props로 데이터 주입받아 확장 가능
 *
 * @see frontend/components/ChecklistResultDisplay.tsx 패턴 참고
 */

import { useState, useMemo } from 'react'
import { ChevronDown, ChevronRight, CheckCircle2, AlertCircle, XCircle } from 'lucide-react'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Badge } from '@/components/ui-base/badge'
import { Progress } from '@/components/ui-base/progress'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui-base/collapsible'
import type { SEOChecklistResult, SEOCheckResult, SEOCheckId, SEOGrade } from '@/types/seo-checker'
import { groupResultsByCategory, getGradeColor, getGradeBgColor } from '@/lib/services/seoCheckerService'

// ============ Props ============

interface SEOCheckerDisplayProps {
  result: SEOChecklistResult
  className?: string
  collapsed?: boolean
  onItemClick?: (id: SEOCheckId) => void
}

interface SEOCategoryGroupProps {
  categoryName: string
  results: SEOCheckResult[]
  defaultOpen?: boolean
  onItemClick?: (id: SEOCheckId) => void
}

interface SEOCheckItemProps {
  result: SEOCheckResult
  onClick?: () => void
}

// ============ 하위 컴포넌트 ============

/** 개별 체크 항목 */
function SEOCheckItem({ result, onClick }: SEOCheckItemProps) {
  const statusConfig = {
    pass: {
      icon: CheckCircle2,
      iconColor: 'text-green-500',
      bgColor: 'bg-green-500/5',
      borderColor: 'border-green-500/30',
    },
    warning: {
      icon: AlertCircle,
      iconColor: 'text-yellow-500',
      bgColor: 'bg-yellow-500/5',
      borderColor: 'border-yellow-500/30',
    },
    fail: {
      icon: XCircle,
      iconColor: 'text-red-500',
      bgColor: 'bg-red-500/5',
      borderColor: 'border-red-500/30',
    },
  }

  const config = statusConfig[result.status]
  const Icon = config.icon

  return (
    <div
      className={`rounded-lg border p-3 ${config.bgColor} ${config.borderColor} ${onClick ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <Icon className={`size-4 ${config.iconColor} flex-shrink-0`} />
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm truncate">{result.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{result.message}</p>
          </div>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-sm font-mono">{result.currentValue}</p>
          <p className="text-xs text-muted-foreground">{result.targetValue}</p>
        </div>
      </div>
    </div>
  )
}

/** 카테고리 그룹 */
function SEOCategoryGroup({ categoryName, results, defaultOpen = true, onItemClick }: SEOCategoryGroupProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)
  const passedCount = results.filter((r) => r.status === 'pass').length
  const totalCount = results.length

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted/50 rounded-lg transition-colors">
        <div className="flex items-center gap-2">
          {isOpen ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          <span className="font-medium text-sm">{categoryName}</span>
        </div>
        <Badge variant={passedCount === totalCount ? 'default' : 'secondary'} className="text-xs">
          {passedCount}/{totalCount}
        </Badge>
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-2 mt-2">
        {results.map((result) => (
          <SEOCheckItem key={result.id} result={result} onClick={onItemClick ? () => onItemClick(result.id) : undefined} />
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

/** 등급 배지 */
function GradeBadge({ grade, score }: { grade: SEOGrade; score: number }) {
  return (
    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${getGradeBgColor(grade)}`}>
      <span className={`text-2xl font-bold ${getGradeColor(grade)}`}>{grade}</span>
      <span className={`text-lg font-semibold ${getGradeColor(grade)}`}>{score}점</span>
    </div>
  )
}

// ============ 메인 컴포넌트 ============

export default function SEOCheckerDisplay({ result, className = '', collapsed = false, onItemClick }: SEOCheckerDisplayProps) {
  const [isCollapsed, setIsCollapsed] = useState(collapsed)

  // 메모이제이션: result.results가 변경될 때만 재계산
  const groupedResults = useMemo(
    () => groupResultsByCategory(result.results),
    [result.results]
  )

  // 필드 ID 매핑 (체크 항목 ID → 폼 필드 ID)
  const fieldIdMap: Record<SEOCheckId, string> = {
    seo_title_length: 'seo_title',
    seo_description_length: 'seo_description',
    content_length: 'content',
    heading_structure: 'content',
    list_or_table: 'content',
    external_links: 'content',
    internal_links: 'content',
    og_image: 'og_image',
    keyword_in_title: 'seo_keywords',
    excerpt_exists: 'excerpt',
  }

  const handleItemClick = (id: SEOCheckId) => {
    if (onItemClick) {
      onItemClick(id)
    } else {
      // 기본 동작: 해당 필드로 포커스
      const fieldId = fieldIdMap[id]
      const element = document.getElementById(fieldId)
      if (element) {
        element.focus()
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      }
    }
  }

  return (
    <Card className={`${className}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">SEO 점수</CardTitle>
          <GradeBadge grade={result.grade} score={result.score} />
        </div>

        {/* 진행률 바 */}
        <div className="space-y-1 mt-3">
          <Progress value={result.score} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>
              {result.passedCount}/{result.totalCount} 항목 통과
            </span>
            <span>{result.score >= 80 ? '🎉 좋습니다!' : result.score >= 60 ? '📝 개선 권장' : '⚠️ 개선 필요'}</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* 카테고리별 체크 항목 */}
        {groupedResults.map((group) => (
          <SEOCategoryGroup
            key={group.category}
            categoryName={group.categoryName}
            results={group.results}
            defaultOpen={!isCollapsed}
            onItemClick={handleItemClick}
          />
        ))}

        {/* 개선 제안 (점수 낮을 때만) */}
        {result.score < 70 && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3 mt-4">
            <p className="text-sm text-yellow-700 dark:text-yellow-400">
              💡 <strong>Tip:</strong> SEO 제목, 설명을 권장 길이에 맞추고, 본문에 리스트나 헤딩을 추가하면 점수가 올라갑니다.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
