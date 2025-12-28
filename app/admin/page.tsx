import { redirect } from 'next/navigation'

// /admin 접속 시 대시보드로 리디렉트 (난독화 경로)
export default function AdminRootPage() {
  redirect('/ctrl-8k3x9z/dashboard')
}
