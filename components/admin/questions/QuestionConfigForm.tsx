'use client'

import { Input } from '@/components/ui-base/input'
import { Plus, X } from 'lucide-react'
import { Label } from '@/components/ui-base/label'
import { Switch } from '@/components/ui-base/switch'
import { Button } from '@/components/ui-base/button'

import type {
  QuestionType,
  AnyQuestionConfig,
  TextConfig,
  NumberConfig,
  DateConfig,
  SelectConfig,
} from '@/types/question'

interface QuestionConfigFormProps {
  type: QuestionType
  config: AnyQuestionConfig
  onChange: (config: AnyQuestionConfig) => void
}

// 텍스트 타입 설정 폼
function TextConfigForm({
  config,
  onChange,
}: {
  config: TextConfig
  onChange: (config: TextConfig) => void
}) {
  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h4 className="font-medium text-sm text-slate-700">텍스트 설정</h4>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="placeholder" className="text-slate-700">Placeholder</Label>
          <Input
            id="placeholder"
            value={config.placeholder || ''}
            onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
            placeholder="예: 답변을 입력해주세요"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="helpText" className="text-slate-700">도움말</Label>
          <Input
            id="helpText"
            value={config.helpText || ''}
            onChange={(e) => onChange({ ...config, helpText: e.target.value })}
            placeholder="예: 자세하게 적어주시면 좋습니다"
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="minLength" className="text-slate-700">최소 글자수</Label>
          <Input
            id="minLength"
            type="number"
            min={0}
            value={config.minLength ?? ''}
            onChange={(e) =>
              onChange({
                ...config,
                minLength: e.target.value ? parseInt(e.target.value) : undefined,
              })
            }
            placeholder="미설정"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxLength" className="text-slate-700">최대 글자수</Label>
          <Input
            id="maxLength"
            type="number"
            min={1}
            value={config.maxLength ?? ''}
            onChange={(e) =>
              onChange({
                ...config,
                maxLength: e.target.value ? parseInt(e.target.value) : undefined,
              })
            }
            placeholder="미설정"
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-slate-200 p-3 bg-white">
        <div>
          <Label htmlFor="isTextarea" className="text-slate-700">텍스트 영역 (여러 줄)</Label>
          <p className="text-xs text-slate-500">긴 답변이 필요한 경우 활성화</p>
        </div>
        <Switch
          id="isTextarea"
          checked={config.isTextarea || false}
          onCheckedChange={(checked) => onChange({ ...config, isTextarea: checked })}
        />
      </div>

      {config.isTextarea && (
        <div className="space-y-2">
          <Label htmlFor="rows" className="text-slate-700">텍스트 영역 높이 (줄 수)</Label>
          <Input
            id="rows"
            type="number"
            min={2}
            max={20}
            value={config.rows ?? 3}
            onChange={(e) =>
              onChange({ ...config, rows: parseInt(e.target.value) || 3 })
            }
            className="bg-white text-slate-900"
          />
        </div>
      )}

      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
        <div>
          <Label htmlFor="isRequired" className="text-slate-700">필수 입력</Label>
          <p className="text-xs text-slate-500">사용자가 반드시 답변해야 함</p>
        </div>
        <Switch
          id="isRequired"
          checked={config.isRequired || false}
          onCheckedChange={(checked) => onChange({ ...config, isRequired: checked })}
        />
      </div>
    </div>
  )
}

// 숫자 타입 설정 폼
function NumberConfigForm({
  config,
  onChange,
}: {
  config: NumberConfig
  onChange: (config: NumberConfig) => void
}) {
  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h4 className="font-medium text-sm text-slate-700">숫자 설정</h4>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="placeholder" className="text-slate-700">Placeholder</Label>
          <Input
            id="placeholder"
            value={config.placeholder || ''}
            onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
            placeholder="예: 숫자를 입력해주세요"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="helpText" className="text-slate-700">도움말</Label>
          <Input
            id="helpText"
            value={config.helpText || ''}
            onChange={(e) => onChange({ ...config, helpText: e.target.value })}
            placeholder="예: 1~100 사이의 숫자"
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="min" className="text-slate-700">최소값</Label>
          <Input
            id="min"
            type="number"
            value={config.min ?? ''}
            onChange={(e) =>
              onChange({
                ...config,
                min: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            placeholder="미설정"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="max" className="text-slate-700">최대값</Label>
          <Input
            id="max"
            type="number"
            value={config.max ?? ''}
            onChange={(e) =>
              onChange({
                ...config,
                max: e.target.value ? parseFloat(e.target.value) : undefined,
              })
            }
            placeholder="미설정"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="step" className="text-slate-700">증가 단위</Label>
          <Input
            id="step"
            type="number"
            min={0.01}
            step={0.01}
            value={config.step ?? 1}
            onChange={(e) =>
              onChange({ ...config, step: parseFloat(e.target.value) || 1 })
            }
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
        <div>
          <Label htmlFor="isRequired" className="text-slate-700">필수 입력</Label>
          <p className="text-xs text-slate-500">사용자가 반드시 답변해야 함</p>
        </div>
        <Switch
          id="isRequired"
          checked={config.isRequired || false}
          onCheckedChange={(checked) => onChange({ ...config, isRequired: checked })}
        />
      </div>
    </div>
  )
}

// 날짜 타입 설정 폼
function DateConfigForm({
  config,
  onChange,
}: {
  config: DateConfig
  onChange: (config: DateConfig) => void
}) {
  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h4 className="font-medium text-sm text-slate-700">날짜 설정</h4>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="placeholder" className="text-slate-700">Placeholder</Label>
          <Input
            id="placeholder"
            value={config.placeholder || ''}
            onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
            placeholder="예: 날짜를 선택해주세요"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="helpText" className="text-slate-700">도움말</Label>
          <Input
            id="helpText"
            value={config.helpText || ''}
            onChange={(e) => onChange({ ...config, helpText: e.target.value })}
            placeholder="예: 기억나는 날짜를 선택해주세요"
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="minDate" className="text-slate-700">최소 날짜</Label>
          <Input
            id="minDate"
            type="date"
            value={config.minDate || ''}
            onChange={(e) =>
              onChange({ ...config, minDate: e.target.value || undefined })
            }
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="maxDate" className="text-slate-700">최대 날짜</Label>
          <Input
            id="maxDate"
            type="date"
            value={config.maxDate || ''}
            onChange={(e) =>
              onChange({ ...config, maxDate: e.target.value || undefined })
            }
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
        <div>
          <Label htmlFor="isRequired" className="text-slate-700">필수 입력</Label>
          <p className="text-xs text-slate-500">사용자가 반드시 답변해야 함</p>
        </div>
        <Switch
          id="isRequired"
          checked={config.isRequired || false}
          onCheckedChange={(checked) => onChange({ ...config, isRequired: checked })}
        />
      </div>
    </div>
  )
}

// 선택 타입 설정 폼
function SelectConfigForm({
  config,
  onChange,
}: {
  config: SelectConfig
  onChange: (config: SelectConfig) => void
}) {
  const options = config.options || []

  const addOption = () => {
    onChange({ ...config, options: [...options, ''] })
  }

  const removeOption = (index: number) => {
    const newOptions = options.filter((_, i) => i !== index)
    onChange({ ...config, options: newOptions })
  }

  const updateOption = (index: number, value: string) => {
    const newOptions = [...options]
    newOptions[index] = value
    onChange({ ...config, options: newOptions })
  }

  return (
    <div className="space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200">
      <h4 className="font-medium text-sm text-slate-700">선택 설정</h4>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="placeholder" className="text-slate-700">Placeholder</Label>
          <Input
            id="placeholder"
            value={config.placeholder || ''}
            onChange={(e) => onChange({ ...config, placeholder: e.target.value })}
            placeholder="예: 선택해주세요"
            className="bg-white text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="helpText" className="text-slate-700">도움말</Label>
          <Input
            id="helpText"
            value={config.helpText || ''}
            onChange={(e) => onChange({ ...config, helpText: e.target.value })}
            placeholder="예: 가장 관심있는 항목을 선택해주세요"
            className="bg-white text-slate-900"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="text-slate-700">선택 옵션 *</Label>
          <Button type="button" size="sm" variant="outline" onClick={addOption}>
            <Plus className="size-4 mr-1" />
            옵션 추가
          </Button>
        </div>

        <div className="space-y-2">
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2">
              <Input
                value={option}
                onChange={(e) => updateOption(index, e.target.value)}
                placeholder={`옵션 ${index + 1}`}
                className="bg-white text-slate-900"
              />
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => removeOption(index)}
                disabled={options.length <= 1}
              >
                <X className="size-4" />
              </Button>
            </div>
          ))}
        </div>

        {options.length === 0 && (
          <p className="text-sm text-red-500">최소 1개 이상의 옵션이 필요합니다</p>
        )}
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-slate-200">
        <div>
          <Label htmlFor="isRequired" className="text-slate-700">필수 입력</Label>
          <p className="text-xs text-slate-500">사용자가 반드시 선택해야 함</p>
        </div>
        <Switch
          id="isRequired"
          checked={config.isRequired || false}
          onCheckedChange={(checked) => onChange({ ...config, isRequired: checked })}
        />
      </div>
    </div>
  )
}

// 메인 컴포넌트
export default function QuestionConfigForm({
  type,
  config,
  onChange,
}: QuestionConfigFormProps) {
  switch (type) {
    case 'text':
      return (
        <TextConfigForm
          config={config as TextConfig}
          onChange={onChange as (config: TextConfig) => void}
        />
      )
    case 'number':
      return (
        <NumberConfigForm
          config={config as NumberConfig}
          onChange={onChange as (config: NumberConfig) => void}
        />
      )
    case 'date':
      return (
        <DateConfigForm
          config={config as DateConfig}
          onChange={onChange as (config: DateConfig) => void}
        />
      )
    case 'select':
      return (
        <SelectConfigForm
          config={config as SelectConfig}
          onChange={onChange as (config: SelectConfig) => void}
        />
      )
    default:
      return null
  }
}
