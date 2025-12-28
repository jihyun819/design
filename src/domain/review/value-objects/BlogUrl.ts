/**
 * BlogUrl Value Object
 *
 * 블로그 URL 검증
 */

import { Result } from '@/shared/result'
import { ValidationError } from '@/domain/errors/DomainError'

/**
 * 허용된 블로그 도메인
 */
const ALLOWED_DOMAINS = [
  'blog.naver.com',
  'm.blog.naver.com',
  'tistory.com',
  'velog.io',
  'brunch.co.kr',
  'medium.com',
]

export class BlogUrl {
  private constructor(private readonly _value: string) {
    Object.freeze(this)
  }

  static create(value: string): Result<BlogUrl, ValidationError> {
    if (!value || value.trim() === '') {
      return Result.err(ValidationError.required('블로그 URL'))
    }

    const trimmed = value.trim()

    // URL 형식 검증
    let url: URL
    try {
      url = new URL(trimmed)
    } catch {
      return Result.err(ValidationError.invalidFormat('블로그 URL', 'https://example.com/...'))
    }

    // HTTPS 강제
    if (url.protocol !== 'https:') {
      return Result.err(ValidationError.invalidField('블로그 URL', 'HTTPS만 허용됩니다'))
    }

    // 허용된 도메인 확인
    const hostname = url.hostname.toLowerCase()
    const isAllowed = ALLOWED_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    )

    if (!isAllowed) {
      return Result.err(
        ValidationError.invalidField(
          '블로그 URL',
          `허용된 블로그 플랫폼: ${ALLOWED_DOMAINS.join(', ')}`
        )
      )
    }

    return Result.ok(new BlogUrl(trimmed))
  }

  static fromTrustedSource(value: string): BlogUrl {
    return new BlogUrl(value)
  }

  get value(): string {
    return this._value
  }

  /**
   * 호스트명 반환
   */
  get hostname(): string {
    return new URL(this._value).hostname
  }

  /**
   * 플랫폼명 반환
   */
  get platform(): string {
    const hostname = this.hostname.toLowerCase()

    if (hostname.includes('naver')) return '네이버 블로그'
    if (hostname.includes('tistory')) return '티스토리'
    if (hostname.includes('velog')) return '벨로그'
    if (hostname.includes('brunch')) return '브런치'
    if (hostname.includes('medium')) return '미디엄'

    return '블로그'
  }

  equals(other: BlogUrl): boolean {
    if (!(other instanceof BlogUrl)) return false
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
