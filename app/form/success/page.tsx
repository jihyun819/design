import { Suspense } from 'react'
import { Sparkles } from 'lucide-react'
import SubmitSuccessModal from '@/components/form/SubmitSuccessModal'

export default function FormSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#0F0F1A]">
        <div className="absolute inset-0 stars-bg opacity-40" />
        <div className="w-full max-w-md relative z-10">
          <div className="bg-[#1A1A2E] rounded-2xl border border-[#C5A572]/30 p-8 text-center">
            <Sparkles className="size-10 text-[#C5A572] animate-pulse mx-auto mb-4" />
            <h2 className="text-xl font-bold text-[#F5EFE6]">로딩 중...</h2>
          </div>
        </div>
      </div>
    }>
      <SubmitSuccessModal />
    </Suspense>
  )
}
