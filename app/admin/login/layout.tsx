import { ReactNode } from 'react'

export default function AdminLoginLayout({ children }: { children: ReactNode }) {
  // 로그인 페이지는 인증 없이 간단한 레이아웃
  return <>{children}</>
}
