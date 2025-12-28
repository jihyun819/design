'use client'

import { useState, useEffect } from 'react'
import { Check, Copy, TriangleAlert, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui-base/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui-base/card'
import { Alert, AlertDescription } from '@/components/ui-base/alert'

interface TestAccountInfo {
  email: string
  name: string
  password: string
}

export default function TestPage() {
  const { data: session, status } = useSession()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [testAccount, setTestAccount] = useState<TestAccountInfo | null>(null)
  const [copiedField, setCopiedField] = useState<string | null>(null)
  const [tossKeyStatus, setTossKeyStatus] = useState<{
    clientKey: boolean
    secretKey: boolean
  } | null>(null)

  const isLoggedIn = status === 'authenticated'
  const isTestUser = session?.user?.email === 'test1@luckberry.kr'

  // 테스트 계정 정보 및 토스 키 상태 로드
  useEffect(() => {
    loadTestAccountInfo()
    checkTossKeys()
  }, [])

  const loadTestAccountInfo = async () => {
    try {
      const res = await fetch('/api/auth/test-login')
      if (res.ok) {
        const data = await res.json()
        setTestAccount(data.testAccount)
      }
    } catch {
      // 무시 - production에서는 403
    }
  }

  const checkTossKeys = () => {
    const clientKey = process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY || ''
    setTossKeyStatus({
      clientKey: clientKey.startsWith('test_'),
      secretKey: true, // 서버에서만 확인 가능하므로 기본 true
    })
  }

  const handleTestLogin = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const res = await fetch('/api/auth/test-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Login failed')
      }

      // 세션 갱신을 위해 페이지 새로고침
      window.location.href = '/'
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/test' })
  }

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      // 복사 실패 무시
    }
  }

  const CopyButton = ({ text, field }: { text: string; field: string }) => (
    <button
      onClick={() => copyToClipboard(text, field)}
      className="ml-2 p-1 hover:bg-gray-200 rounded transition-colors"
      title="복사"
    >
      {copiedField === field ? (
        <Check className="size-4 text-green-600" />
      ) : (
        <Copy className="size-4 text-gray-500" />
      )}
    </button>
  )

  // Production 환경 체크
  if (process.env.NODE_ENV === 'production') {
    return (
      <div className="container mx-auto p-8 max-w-4xl">
        <Alert variant="destructive">
          <TriangleAlert className="size-4" />
          <AlertDescription>
            테스트 페이지는 개발 환경에서만 사용할 수 있습니다.
          </AlertDescription>
        </Alert>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2">테스트 환경</h1>
      <p className="text-gray-600 mb-6">
        럭키베리 운세 서비스 테스트를 위한 개발자 도구입니다.
      </p>

      {/* 환경 상태 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* 로그인 상태 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              {isLoggedIn ? (
                <CheckCircle className="size-5 text-green-600" />
              ) : (
                <XCircle className="size-5 text-red-500" />
              )}
              로그인 상태
            </CardTitle>
          </CardHeader>
          <CardContent>
            {status === 'loading' ? (
              <p className="text-gray-500">확인 중...</p>
            ) : isLoggedIn ? (
              <div className="space-y-2">
                <p className="text-green-600 font-medium">로그인됨</p>
                <p className="text-sm text-gray-600">
                  계정: {session?.user?.email}
                </p>
                <p className="text-sm text-gray-600">
                  이름: {session?.user?.name}
                </p>
                {isTestUser && (
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                    테스트 계정
                  </span>
                )}
              </div>
            ) : (
              <p className="text-red-500">미로그인</p>
            )}
          </CardContent>
        </Card>

        {/* 토스페이먼츠 상태 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              {tossKeyStatus?.clientKey ? (
                <CheckCircle className="size-5 text-green-600" />
              ) : (
                <TriangleAlert className="size-5 text-yellow-500" />
              )}
              토스페이먼츠
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tossKeyStatus?.clientKey ? (
              <p className="text-green-600 font-medium">테스트 모드 활성화</p>
            ) : (
              <p className="text-yellow-600">프로덕션 키 사용 중 (주의)</p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              Client Key: {process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY?.substring(0, 15)}...
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 테스트 로그인 섹션 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>테스트 계정 로그인</CardTitle>
          <CardDescription>
            SNS 인증 없이 즉시 로그인하여 전체 플로우를 테스트합니다.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {testAccount && (
            <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-2">
              <div className="flex items-center">
                <span className="text-sm text-gray-600 w-20">이메일:</span>
                <code className="bg-white px-2 py-1 rounded border text-sm">
                  {testAccount.email}
                </code>
                <CopyButton text={testAccount.email} field="email" />
              </div>
              <div className="flex items-center">
                <span className="text-sm text-gray-600 w-20">이름:</span>
                <code className="bg-white px-2 py-1 rounded border text-sm">
                  {testAccount.name}
                </code>
              </div>
              <div className="flex items-center">
                <span className="text-sm text-gray-600 w-20">비밀번호:</span>
                <code className="bg-white px-2 py-1 rounded border text-sm">
                  {testAccount.password}
                </code>
                <CopyButton text={testAccount.password} field="password" />
              </div>
            </div>
          )}

          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="flex gap-3">
            {!isLoggedIn ? (
              <Button
                onClick={handleTestLogin}
                disabled={isLoading}
                size="lg"
                className="w-full md:w-auto"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    로그인 중...
                  </>
                ) : (
                  '테스트 계정으로 로그인'
                )}
              </Button>
            ) : (
              <Button
                onClick={handleLogout}
                variant="outline"
                size="lg"
              >
                로그아웃
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* 결제 테스트 시나리오 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-semibold">결제 테스트 시나리오</h2>

        {/* 성공 케이스 */}
        <Card className="border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-green-700 flex items-center gap-2">
              <CheckCircle className="size-5" />
              결제 성공 케이스
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="list-decimal list-inside space-y-3 text-gray-700">
              <li>
                위 버튼으로 <strong>테스트 로그인</strong>
              </li>
              <li>
                홈 화면에서 <strong>상품 선택</strong> (19,800원)
              </li>
              <li>
                <div className="mt-1 ml-5">
                  <span className="text-sm text-gray-600">카드번호:</span>
                  <code className="ml-2 bg-green-50 px-2 py-1 rounded border border-green-200 text-sm font-mono">
                    4490000000000001
                  </code>
                  <CopyButton text="4490000000000001" field="card-success" />
                </div>
              </li>
              <li>
                <div className="mt-1 ml-5 space-y-1">
                  <div>
                    <span className="text-sm text-gray-600">유효기간:</span>
                    <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-sm">12/25</code>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">비밀번호:</span>
                    <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-sm">12</code>
                  </div>
                  <div>
                    <span className="text-sm text-gray-600">생년월일:</span>
                    <code className="ml-2 bg-gray-100 px-2 py-1 rounded text-sm">900101</code>
                  </div>
                </div>
              </li>
              <li>결제 승인 확인</li>
              <li>사용자 정보 입력 (이름, 생년월일, 생시, 성별)</li>
              <li>제출 후 1-2분 대기 (보고서 생성)</li>
              <li>마이페이지에서 보고서 확인</li>
            </ol>
          </CardContent>
        </Card>

        {/* 실패 케이스 */}
        <Card className="border-red-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-red-700 flex items-center gap-2">
              <XCircle className="size-5" />
              결제 실패 케이스
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700">
              아래 카드번호 사용 시 결제가 실패합니다:
            </p>
            <div className="mt-2">
              <code className="bg-red-50 px-3 py-1.5 rounded border border-red-200 text-sm font-mono">
                4490000000000002
              </code>
              <CopyButton text="4490000000000002" field="card-fail" />
            </div>
            <p className="text-sm text-gray-500 mt-2">
              이 카드번호를 사용하면 토스페이먼츠에서 결제 실패 응답을 반환합니다.
            </p>
          </CardContent>
        </Card>

        {/* 추가 테스트 카드 */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-gray-700">추가 테스트 카드번호</CardTitle>
            <CardDescription>
              토스페이먼츠 테스트 환경에서 사용 가능한 카드번호입니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 font-medium">카드번호</th>
                    <th className="text-left py-2 font-medium">결과</th>
                    <th className="text-left py-2 font-medium">설명</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  <tr>
                    <td className="py-2 font-mono">4490000000000001</td>
                    <td className="py-2 text-green-600">성공</td>
                    <td className="py-2 text-gray-600">일반 승인</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono">4490000000000002</td>
                    <td className="py-2 text-red-600">실패</td>
                    <td className="py-2 text-gray-600">한도 초과</td>
                  </tr>
                  <tr>
                    <td className="py-2 font-mono">4490000000000003</td>
                    <td className="py-2 text-red-600">실패</td>
                    <td className="py-2 text-gray-600">카드 분실</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 빠른 링크 */}
      {isLoggedIn && (
        <Card className="mt-6">
          <CardHeader className="pb-3">
            <CardTitle>빠른 링크</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              <a
                href="/"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all border border-slate-300 bg-white shadow-xs hover:bg-slate-50 hover:text-slate-900 text-slate-700 h-9 px-4 py-2"
              >
                홈
              </a>
              <a
                href="/mypage"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all border border-slate-300 bg-white shadow-xs hover:bg-slate-50 hover:text-slate-900 text-slate-700 h-9 px-4 py-2"
              >
                마이페이지
              </a>
              <a
                href="/admin"
                className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all border border-slate-300 bg-white shadow-xs hover:bg-slate-50 hover:text-slate-900 text-slate-700 h-9 px-4 py-2"
              >
                관리자
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
