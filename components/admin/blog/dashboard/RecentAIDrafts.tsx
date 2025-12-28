'use client'

import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Button } from '@/components/ui-base/button'
import { Badge } from '@/components/ui-base/badge'
import { BlogPost } from '@/types/blog'

interface RecentAIDraftsProps {
  drafts: BlogPost[]
  onPublish: (id: string) => void
  isLoading?: boolean
}

export function RecentAIDrafts({ drafts, onPublish, isLoading }: RecentAIDraftsProps) {
  if (drafts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">🤖 AI 생성 초안</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-500 text-center py-8">
            승인 대기 중인 AI 생성 글이 없습니다.
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg">🤖 AI 생성 초안 ({drafts.length})</CardTitle>
        <Link href="/admin/blog?source=ai&status=draft">
          <Button variant="link" size="sm">전체 보기 →</Button>
        </Link>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-lg"
            >
              <div className="flex-1 min-w-0 mr-4">
                <p className="font-medium text-slate-900 truncate">{draft.title}</p>
                <div className="flex items-center gap-2 mt-1">
                  {draft.seo_score !== null && draft.seo_score !== undefined && (
                    <Badge
                      variant="outline"
                      className={
                        draft.seo_score >= 80
                          ? 'border-green-500 text-green-700'
                          : draft.seo_score >= 60
                          ? 'border-yellow-500 text-yellow-700'
                          : 'border-red-500 text-red-700'
                      }
                    >
                      SEO {draft.seo_score}
                    </Badge>
                  )}
                  <span className="text-xs text-slate-500">
                    {draft.created_at ? new Date(draft.created_at).toLocaleDateString('ko-KR') : '-'}
                  </span>
                </div>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Link href={`/admin/blog/${draft.id}/edit`}>
                  <Button size="sm" variant="outline">
                    수정
                  </Button>
                </Link>
                <Button
                  size="sm"
                  onClick={() => onPublish(draft.id)}
                  disabled={isLoading}
                >
                  승인
                </Button>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
