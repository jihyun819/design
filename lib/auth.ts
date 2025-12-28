import { NextAuthOptions } from 'next-auth'
import NaverProvider from 'next-auth/providers/naver'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || '',
  process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() || ''
)

export const authOptions: NextAuthOptions = {
  providers: [
    NaverProvider({
      clientId: process.env.NAVER_CLIENT_ID?.trim() || '',
      clientSecret: process.env.NAVER_CLIENT_SECRET?.trim() || '',
    }),
  ],
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    async signIn({ user, account, profile }) {
      if (!user.email) return false

      try {
        // next_auth_users 테이블에 사용자 저장/업데이트
        const { data: existingUser, error: selectError } = await supabase
          .from('next_auth_users')
          .select('id')
          .eq('email', user.email)
          .single()

        if (selectError && selectError.code !== 'PGRST116') {
          console.error('Error checking user:', selectError)
          return false
        }

        let userId: string

        if (!existingUser) {
          // 새 사용자 생성
          const { data: newUser, error: insertError } = await supabase
            .from('next_auth_users')
            .insert({
              email: user.email,
              name: user.name,
              image: user.image,
            })
            .select('id')
            .single()

          if (insertError || !newUser) {
            console.error('Error creating user:', insertError)
            return false
          }
          userId = newUser.id
        } else {
          userId = existingUser.id
        }

        // profiles 테이블에도 프로필 생성/업데이트
        const { error: profileError } = await supabase
          .from('profiles')
          .upsert({
            id: userId,
            email: user.email,
            name: user.name,
            updated_at: new Date().toISOString(),
          }, {
            onConflict: 'id'
          })

        if (profileError) {
          console.error('Error creating profile:', profileError)
        }

        // 계정 정보 저장
        if (account) {
          const { error: accountError } = await supabase
            .from('next_auth_accounts')
            .upsert({
              userId: userId,
              type: account.type,
              provider: account.provider,
              providerAccountId: account.providerAccountId,
              access_token: account.access_token,
              refresh_token: account.refresh_token,
              expires_at: account.expires_at,
              token_type: account.token_type,
              scope: account.scope,
              id_token: account.id_token,
            }, {
              onConflict: 'provider,"providerAccountId"'
            })

          if (accountError) {
            console.error('Error saving account:', accountError)
          }
        }

        return true
      } catch (error) {
        console.error('SignIn error:', error)
        return false
      }
    },
    async jwt({ token, user, account }) {
      if (user) {
        // 첫 로그인 시 DB에서 사용자 ID 가져오기
        const { data } = await supabase
          .from('next_auth_users')
          .select('id')
          .eq('email', user.email)
          .single()

        if (data) {
          token.userId = data.id
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId as string
      }
      return session
    },
  },
  pages: {
    signIn: '/?auth=true',
    error: '/?auth=true',
  },
}

/**
 * 관리자 권한 확인
 * @param email 사용자 이메일
 * @returns 관리자 여부
 */
export function isAdmin(email: string | undefined | null): boolean {
  if (!email) return false

  // Vercel 환경변수에 \n이 포함될 수 있으므로 trim() 추가
  const adminEmails = process.env.ADMIN_EMAILS?.trim().split(',').map(e => e.trim()) || []
  return adminEmails.includes(email)
}
