'use client'

import { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui-base/button'
import { Input } from '@/components/ui-base/input'
import { Label } from '@/components/ui-base/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui-base/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui-base/card'
import { Switch } from '@/components/ui-base/switch'
import { CustomQuestion, QuestionFormData, QuestionType, getDefaultConfig, AnyQuestionConfig, SelectConfig, TextConfig, NumberConfig } from '@/types/admin'
import { adminApi } from '@/lib/api-client'
import QuestionConfigForm from '@/components/admin/questions/QuestionConfigForm'

export default function AdminQuestionsPage() {
  const [questions, setQuestions] = useState<CustomQuestion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<CustomQuestion | null>(null)

  const [formData, setFormData] = useState<QuestionFormData>({
    question_text: '',
    question_type: 'text',
    config: getDefaultConfig('text'),
    order_index: 1,
    is_active: true,
  })

  // 질문 목록 가져오기
  const fetchQuestions = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      // include_inactive=true로 비활성 질문도 가져옴
      const response = await adminApi.get('/api/admin/questions?include_inactive=true')

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '질문을 불러오는데 실패했습니다')
      }

      const data = await response.json()
      setQuestions(data.questions || [])
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '질문을 불러오는데 실패했습니다'
      setError(errorMessage)
      console.error('Failed to fetch questions:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // 컴포넌트 마운트 시 질문 목록 로드
  useEffect(() => {
    fetchQuestions()
  }, [fetchQuestions])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      setIsSaving(true)
      setError(null)

      const isEdit = editingQuestion !== null
      const url = isEdit
        ? `/api/admin/questions/${editingQuestion.id}`
        : '/api/admin/questions'

      const response = isEdit
        ? await adminApi.put(url, formData)
        : await adminApi.post(url, formData)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '저장에 실패했습니다')
      }

      // 성공 시 목록 새로고침
      await fetchQuestions()
      resetForm()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '저장에 실패했습니다'
      setError(errorMessage)
      console.error('Failed to save question:', err)
    } finally {
      setIsSaving(false)
    }
  }

  const resetForm = () => {
    setFormData({
      question_text: '',
      question_type: 'text',
      config: getDefaultConfig('text'),
      order_index: questions.length + 1,
      is_active: true,
    })
    setIsFormOpen(false)
    setEditingQuestion(null)
  }

  const handleEdit = (question: CustomQuestion) => {
    setEditingQuestion(question)
    setFormData({
      question_text: question.question_text,
      question_type: question.question_type,
      config: question.config || getDefaultConfig(question.question_type),
      order_index: question.order_index,
      is_active: question.is_active,
    })
    setIsFormOpen(true)
  }

  // 질문 타입 변경 시 config 초기화
  const handleTypeChange = (newType: QuestionType) => {
    setFormData({
      ...formData,
      question_type: newType,
      config: getDefaultConfig(newType),
    })
  }

  // config 변경 핸들러
  const handleConfigChange = (newConfig: AnyQuestionConfig) => {
    setFormData({
      ...formData,
      config: newConfig,
    })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('질문을 삭제하시겠습니까?')) return

    try {
      setError(null)
      const response = await adminApi.delete(`/api/admin/questions/${id}`)

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || '삭제에 실패했습니다')
      }

      // 성공 시 목록 새로고침
      await fetchQuestions()
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '삭제에 실패했습니다'
      setError(errorMessage)
      console.error('Failed to delete question:', err)
    }
  }

  const typeLabels: Record<QuestionType, string> = {
    text: '텍스트',
    number: '숫자',
    date: '날짜',
    select: '선택',
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">선택 질문 관리</h2>
          <p className="text-sm text-slate-600">사용자 입력 폼에 추가할 질문을 관리합니다</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} disabled={isLoading}>
          새 질문 추가
        </Button>
      </div>

      {/* 에러 메시지 표시 */}
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.28 7.22a.75.75 0 00-1.06 1.06L8.94 10l-1.72 1.72a.75.75 0 101.06 1.06L10 11.06l1.72 1.72a.75.75 0 101.06-1.06L11.06 10l1.72-1.72a.75.75 0 00-1.06-1.06L10 8.94 8.28 7.22z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-red-800">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                type="button"
                onClick={() => setError(null)}
                className="inline-flex rounded-md bg-red-50 p-1.5 text-red-500 hover:bg-red-100"
              >
                <span className="sr-only">Dismiss</span>
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {isFormOpen && (
        <Card>
          <CardHeader>
            <CardTitle>{editingQuestion ? '질문 수정' : '새 질문 추가'}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="question_text" className="text-slate-700 font-medium">질문 *</Label>
                <Input
                  id="question_text"
                  value={formData.question_text}
                  onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                  placeholder="예: 현재 가장 고민되는 부분은 무엇인가요?"
                  required
                  className="bg-white text-slate-900"
                />
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="question_type" className="text-slate-700 font-medium">질문 타입 *</Label>
                  <Select
                    value={formData.question_type}
                    onValueChange={(value) => handleTypeChange(value as QuestionType)}
                  >
                    <SelectTrigger className="bg-white text-slate-900">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">텍스트</SelectItem>
                      <SelectItem value="number">숫자</SelectItem>
                      <SelectItem value="date">날짜</SelectItem>
                      <SelectItem value="select">선택</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="order_index" className="text-slate-700 font-medium">순서</Label>
                  <Input
                    id="order_index"
                    type="number"
                    value={formData.order_index}
                    onChange={(e) =>
                      setFormData({ ...formData, order_index: parseInt(e.target.value) })
                    }
                    min={1}
                    className="bg-white text-slate-900"
                  />
                </div>
              </div>

              {/* 타입별 설정 폼 */}
              <QuestionConfigForm
                type={formData.question_type}
                config={formData.config}
                onChange={handleConfigChange}
              />

              <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 bg-white">
                <Label htmlFor="is_active" className="text-slate-700 font-medium">활성화</Label>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={resetForm} disabled={isSaving}>
                  취소
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving ? '저장 중...' : editingQuestion ? '수정' : '추가'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 질문 목록 */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-2">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-600" />
              <p className="text-slate-500">질문 목록을 불러오는 중...</p>
            </div>
          </div>
        ) : questions.length === 0 ? (
          <Card className="border-slate-200 bg-white">
            <CardContent className="p-8 text-center">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                <svg
                  className="h-6 w-6 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <p className="text-slate-700 font-medium mb-1">등록된 질문이 없습니다.</p>
              <p className="text-sm text-slate-500 mb-4">사용자 폼에 추가할 선택 질문을 만들어보세요.</p>
              <Button onClick={() => setIsFormOpen(true)}>첫 질문 추가하기</Button>
            </CardContent>
          </Card>
        ) : (
          questions.map((question) => (
            <Card key={question.id} className="border-slate-200 bg-white">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-medium text-slate-500">
                        {question.order_index}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-slate-100 text-slate-600">
                        {typeLabels[question.question_type]}
                      </span>
                      <span
                        className={`text-xs px-2 py-1 rounded ${
                          question.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {question.is_active ? '활성' : '비활성'}
                      </span>
                    </div>
                    <p className="font-medium text-slate-900 mb-1">{question.question_text}</p>
                    {question.config?.isRequired && (
                      <span className="text-xs px-2 py-0.5 rounded bg-red-100 text-red-700 mr-2">
                        필수
                      </span>
                    )}
                    {question.question_type === 'select' && (question.config as SelectConfig)?.options?.length > 0 && (
                      <p className="text-sm text-slate-600">옵션: {(question.config as SelectConfig).options.join(', ')}</p>
                    )}
                    {question.question_type === 'text' && (question.config as TextConfig)?.isTextarea && (
                      <p className="text-sm text-slate-500">텍스트 영역</p>
                    )}
                    {question.question_type === 'number' && ((question.config as NumberConfig)?.min !== undefined || (question.config as NumberConfig)?.max !== undefined) && (
                      <p className="text-sm text-slate-500">
                        범위: {(question.config as NumberConfig)?.min ?? '제한없음'} ~ {(question.config as NumberConfig)?.max ?? '제한없음'}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(question)}>
                      수정
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(question.id)}>
                      삭제
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
