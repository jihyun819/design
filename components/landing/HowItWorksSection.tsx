import { Lock, FileText, Bell } from 'lucide-react'

export function HowItWorksSection() {
  const steps = [
    {
      number: 1,
      icon: Lock,
      title: "로그인 & 결제",
      description: "SNS 간편로그인으로 30초 안에 시작하세요"
    },
    {
      number: 2,
      icon: FileText,
      title: "정보 입력",
      description: "이름, 생년월일, 출생시간만 입력하면 준비 완료"
    },
    {
      number: 3,
      icon: Bell,
      title: "보고서 수령",
      description: "5분 이내 SMS/카카오톡으로 완성 알림"
    }
  ]

  return (
    <section className="relative bg-[#0F0F1A] py-16 px-4 overflow-hidden">
      {/* 배경 효과 */}
      <div className="absolute inset-0 stars-bg opacity-40" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#1A1A2E] to-[#0F0F1A]" />

      <div className="container mx-auto max-w-4xl relative z-10">
        {/* 섹션 헤더 */}
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#F5EFE6] mb-4"
              style={{ fontFamily: "'Noto Serif KR', serif" }}>
            3단계로 간편하게
          </h2>
          <p className="text-base text-[#9B9BAB]">
            복잡한 절차 없이 빠르고 간편하게 시작하세요
          </p>
        </div>

        {/* 타임라인 */}
        <div className="relative">
          {/* 연결선 */}
          <div className="absolute top-12 left-0 right-0 h-[2px] bg-gradient-to-r from-[#C5A572]/30 via-[#C5A572]/60 to-[#C5A572]/30 hidden md:block"
               style={{ top: '50px' }}
          />

          {/* 스텝 카드 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((step, index) => {
              const Icon = step.icon
              return (
                <div key={index} className={`relative flex flex-col items-center text-center animate-float-up stagger-${index + 1}`}>
                  {/* 스텝 번호 배지 */}
                  <div className="relative mb-6">
                    <div className="w-20 h-20 rounded-full bg-[#1A1A2E] border-2 border-[#C5A572] flex items-center justify-center relative z-10">
                      <Icon className="h-8 w-8 text-[#D4B896]" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-br from-[#C5A572] to-[#D4B896] flex items-center justify-center text-[#1A1A2E] font-bold text-sm border-2 border-[#0F0F1A]">
                      {step.number}
                    </div>
                  </div>

                  {/* 카드 내용 */}
                  <div className="card-mystic p-6 w-full">
                    <h3 className="text-xl font-bold text-[#F5EFE6] mb-3"
                        style={{ fontFamily: "'Noto Serif KR', serif" }}>
                      {step.title}
                    </h3>
                    <p className="text-sm text-[#9B9BAB] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* 하단 강조 */}
        <div className="mt-12 text-center">
          <p className="text-sm text-[#9B9BAB]">
            전체 과정이 <span className="text-[#D4B896] font-semibold">5분 이내</span>에 완료됩니다
          </p>
        </div>
      </div>
    </section>
  )
}
