'use client'

import { useScrollAnimation, useScrollAnimationGroup } from '@/hooks/useScrollAnimation'
import { ReactNode } from 'react'

interface ProcessStep {
  /** 단계 번호 또는 아이콘 */
  step?: number | ReactNode
  /** 단계 제목 */
  title: string
  /** 단계 설명 */
  description?: string
  /** 소요 시간 */
  duration?: string
  /** 완료 여부 */
  completed?: boolean
}

interface ProcessTimelineProps {
  /** 단계들 */
  steps: ProcessStep[]
  /** 타이틀 */
  title?: string
  /** 총 소요 시간 */
  totalDuration?: string
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 프로세스 타임라인 컴포넌트
 *
 * 단계별 프로세스를 시각적 타임라인으로 표시
 */
export function ProcessTimeline({
  steps,
  title,
  totalDuration,
  className = '',
}: ProcessTimelineProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.2 })
  const { setRef, inViewStates } = useScrollAnimationGroup(steps.length, { threshold: 0.3 })

  return (
    <div
      ref={ref}
      className={`
        w-full
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      {/* 헤더 */}
      {(title || totalDuration) && (
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800">
          {title && (
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          )}
          {totalDuration && (
            <span className="inline-flex items-center gap-1 px-2 py-1 bg-rose/10 border border-rose/20 rounded-full text-xs text-rose">
              <svg
                className="w-3 h-3"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              총 {totalDuration}
            </span>
          )}
        </div>
      )}

      {/* 타임라인 */}
      <div className="relative">
        {/* 연결선 */}
        <div className="absolute left-5 top-0 bottom-0 w-px bg-gradient-to-b from-rose via-rose/50 to-zinc-700" />

        {/* 단계들 */}
        <div className="space-y-4">
          {steps.map((step, index) => (
            <div
              key={index}
              ref={setRef(index)}
              className={`
                relative flex items-start gap-4 pl-12
                scroll-fade-up ${inViewStates[index] ? 'in-view' : ''}
              `}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* 단계 원 */}
              <div
                className={`
                  absolute left-0 w-10 h-10
                  flex items-center justify-center
                  rounded-full
                  ${step.completed
                    ? 'bg-rose text-white'
                    : 'bg-zinc-800 border border-zinc-700 text-zinc-400'
                  }
                  font-semibold text-sm
                  transition-all duration-300
                `}
              >
                {typeof step.step === 'number' ? (
                  step.step
                ) : step.step ? (
                  step.step
                ) : (
                  index + 1
                )}
              </div>

              {/* 단계 내용 */}
              <div className="flex-1 pb-4">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-medium text-white">{step.title}</h4>
                  {step.duration && (
                    <span className="text-xs text-zinc-500">{step.duration}</span>
                  )}
                </div>
                {step.description && (
                  <p className="text-xs text-zinc-500">{step.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

interface HorizontalTimelineProps {
  /** 단계들 */
  steps: ProcessStep[]
  /** 현재 활성 단계 (0부터 시작) */
  activeStep?: number
  /** 추가 CSS 클래스 */
  className?: string
}

/**
 * 수평 타임라인 컴포넌트
 *
 * 단계별 프로세스를 수평으로 표시 (간단한 버전)
 */
export function HorizontalTimeline({
  steps,
  activeStep = 0,
  className = '',
}: HorizontalTimelineProps) {
  const { ref, isInView } = useScrollAnimation({ threshold: 0.3 })

  return (
    <div
      ref={ref}
      className={`
        w-full
        scroll-fade-up ${isInView ? 'in-view' : ''}
        ${className}
      `}
    >
      <div className="flex items-center justify-between">
        {steps.map((step, index) => (
          <div key={index} className="flex items-center flex-1">
            {/* 단계 */}
            <div className="flex flex-col items-center">
              {/* 원 */}
              <div
                className={`
                  w-8 h-8 flex items-center justify-center
                  rounded-full text-sm font-semibold
                  transition-all duration-300
                  ${index <= activeStep
                    ? 'bg-rose text-white'
                    : 'bg-zinc-800 border border-zinc-700 text-zinc-500'
                  }
                `}
              >
                {index < activeStep ? (
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                ) : (
                  index + 1
                )}
              </div>

              {/* 레이블 */}
              <span
                className={`
                  mt-2 text-xs text-center
                  ${index <= activeStep ? 'text-rose' : 'text-zinc-500'}
                `}
              >
                {step.title}
              </span>
            </div>

            {/* 연결선 */}
            {index < steps.length - 1 && (
              <div
                className={`
                  flex-1 h-px mx-2
                  ${index < activeStep ? 'bg-rose' : 'bg-zinc-700'}
                  transition-all duration-300
                `}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export default ProcessTimeline
