/**
 * Checklist Result Display Component
 *
 * 외부 리뷰 검증 결과를 체크리스트 형태로 표시
 *
 * Features:
 * - 각 규칙의 통과/실패 상태 표시
 * - 키워드별 출현 횟수 표시
 * - 전체 결과 요약
 *
 * SOLID 원칙:
 * - S (Single Responsibility): 체크리스트 결과 UI 표시만 담당
 * - O (Open/Closed): Props로 데이터 주입받아 확장 가능
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui-base/card'
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react'
import { Badge } from '@/components/ui-base/badge'
import { Alert, AlertDescription } from '@/components/ui-base/alert'

// ============ Types ============

export interface KeywordFrequency {
  keyword: string
  count: number
}

export interface RuleCheckResult {
  rule_id: string
  rule_name: string
  target: 'title' | 'content' | 'both'
  condition: 'any_required' | 'all_required'
  min_count: number
  passed: boolean
  keyword_frequencies: KeywordFrequency[]
  message: string
}

export interface ChecklistResult {
  passed: boolean
  rule_results: RuleCheckResult[]
  message: string
}

interface ChecklistResultDisplayProps {
  result: ChecklistResult
  className?: string
}

// ============ Component ============

export default function ChecklistResultDisplay({
  result,
  className = '',
}: ChecklistResultDisplayProps) {
  const passedCount = result.rule_results.filter((r) => r.passed).length
  const totalCount = result.rule_results.length

  const getTargetLabel = (target: string) => {
    switch (target) {
      case 'title':
        return '제목'
      case 'content':
        return '본문'
      case 'both':
        return '제목+본문'
      default:
        return target
    }
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {/* 전체 결과 헤더 */}
      <Card className={result.passed ? 'border-green-500/50' : 'border-red-500/50'}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {result.passed ? (
                <CheckCircle className="size-5 text-green-500" />
              ) : (
                <XCircle className="size-5 text-red-500" />
              )}
              검증 체크리스트
            </CardTitle>
            <Badge variant={result.passed ? 'default' : 'destructive'}>
              {passedCount}/{totalCount} 항목 통과
            </Badge>
          </div>
          <CardDescription>{result.message}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-3">
          {result.rule_results.map((rule) => (
            <div
              key={rule.rule_id}
              className={`rounded-lg border p-4 ${
                rule.passed
                  ? 'bg-green-500/5 border-green-500/30'
                  : 'bg-red-500/5 border-red-500/30'
              }`}
            >
              {/* 규칙 헤더 */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  {rule.passed ? (
                    <CheckCircle className="size-4 text-green-500 flex-shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="size-4 text-red-500 flex-shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="font-medium text-sm">{rule.rule_name}</p>
                    <div className="flex gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {getTargetLabel(rule.target)}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        최소 {rule.min_count}회
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* 키워드 출현 횟수 */}
              <div className="ml-6 space-y-1">
                {rule.keyword_frequencies.map((kf, idx) => {
                  const isQualified = kf.count >= rule.min_count
                  return (
                    <div key={idx} className="flex items-center gap-2 text-sm">
                      <span
                        className={`font-mono ${
                          isQualified ? 'text-green-600' : 'text-red-600'
                        }`}
                      >
                        {isQualified ? '✓' : '✗'}
                      </span>
                      <span className="text-muted-foreground">
                        <strong className="text-foreground">{kf.keyword}</strong>: {kf.count}회
                        {!isQualified && (
                          <span className="text-xs text-red-500 ml-1">
                            (최소 {rule.min_count}회 필요)
                          </span>
                        )}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* 규칙 메시지 */}
              <p className="text-xs text-muted-foreground mt-2 ml-6">{rule.message}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 안내 메시지 */}
      {!result.passed && (
        <Alert className="bg-yellow-500/10 border-yellow-500/30">
          <AlertCircle className="size-4 text-yellow-500" />
          <AlertDescription className="text-yellow-600 dark:text-yellow-400">
            일부 조건을 충족하지 못했습니다. 관리자가 수동으로 검토합니다.
            <br />
            위 체크리스트를 참고하여 블로그 글을 수정하시면 자동 승인될 가능성이 높아집니다.
          </AlertDescription>
        </Alert>
      )}
    </div>
  )
}
