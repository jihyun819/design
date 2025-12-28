/**
 * BlogUrl Value Object Tests
 */

import { BlogUrl } from '@/domain/review'

describe('BlogUrl', () => {
  describe('create with valid URLs', () => {
    const validUrls = [
      // Naver Blog
      'https://blog.naver.com/username/123456789',
      'https://m.blog.naver.com/mypost',
      // Tistory
      'https://myblog.tistory.com/123',
      'https://example.tistory.com/entry/title',
      // Velog
      'https://velog.io/@username/post-title',
      'https://velog.io/@user/my-post',
      // Brunch
      'https://brunch.co.kr/@author/123',
      'https://brunch.co.kr/@writer/article',
      // Medium
      'https://medium.com/@username/article-title-abc123',
      'https://medium.com/some-publication/article',
    ]

    validUrls.forEach((url) => {
      it(`should accept ${url}`, () => {
        const result = BlogUrl.create(url)
        expect(result.isOk()).toBe(true)
        expect(result.getValue().value).toBe(url)
      })
    })
  })

  describe('create with invalid URLs', () => {
    it('should reject empty string', () => {
      const result = BlogUrl.create('')
      expect(result.isErr()).toBe(true)
    })

    it('should reject null', () => {
      const result = BlogUrl.create(null as unknown as string)
      expect(result.isErr()).toBe(true)
    })

    it('should reject non-URL string', () => {
      const result = BlogUrl.create('not-a-url')
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('URL')
    })

    it('should reject HTTP URLs (HTTPS required)', () => {
      const result = BlogUrl.create('http://blog.naver.com/user/123')
      expect(result.isErr()).toBe(true)
      expect(result.getError().message).toContain('HTTPS')
    })

    it('should reject unsupported blog platforms', () => {
      const unsupportedUrls = [
        'https://twitter.com/user/status/123',
        'https://facebook.com/post/123',
        'https://instagram.com/p/abc123',
        'https://youtube.com/watch?v=abc123',
        'https://github.com/user/repo',
        'https://example.com/my-blog-post',
      ]

      unsupportedUrls.forEach((url) => {
        const result = BlogUrl.create(url)
        expect(result.isErr()).toBe(true)
      })
    })
  })

  describe('platform detection', () => {
    it('should detect Naver blog', () => {
      const url = BlogUrl.fromTrustedSource('https://blog.naver.com/user/123')
      expect(url.platform).toBe('네이버 블로그')
    })

    it('should detect Tistory blog', () => {
      const url = BlogUrl.fromTrustedSource('https://myblog.tistory.com/123')
      expect(url.platform).toBe('티스토리')
    })

    it('should detect Velog', () => {
      const url = BlogUrl.fromTrustedSource('https://velog.io/@user/post')
      expect(url.platform).toBe('벨로그')
    })

    it('should detect Brunch', () => {
      const url = BlogUrl.fromTrustedSource('https://brunch.co.kr/@author/123')
      expect(url.platform).toBe('브런치')
    })

    it('should detect Medium', () => {
      const url = BlogUrl.fromTrustedSource('https://medium.com/@user/article')
      expect(url.platform).toBe('미디엄')
    })
  })

  describe('URL normalization', () => {
    it('should normalize URL with trailing slash', () => {
      const result = BlogUrl.create('https://blog.naver.com/user/123/')
      expect(result.isOk()).toBe(true)
    })

    it('should handle URL with query parameters', () => {
      const result = BlogUrl.create('https://blog.naver.com/user/123?ref=share')
      expect(result.isOk()).toBe(true)
    })
  })

  describe('hostname', () => {
    it('should return hostname from URL', () => {
      const blogUrl = BlogUrl.fromTrustedSource('https://myblog.tistory.com/123')
      expect(blogUrl.hostname).toBe('myblog.tistory.com')
    })
  })

  describe('equality', () => {
    it('should be equal for same URL', () => {
      const a = BlogUrl.fromTrustedSource('https://blog.naver.com/user/123')
      const b = BlogUrl.fromTrustedSource('https://blog.naver.com/user/123')
      expect(a.equals(b)).toBe(true)
    })

    it('should not be equal for different URLs', () => {
      const a = BlogUrl.fromTrustedSource('https://blog.naver.com/user/123')
      const b = BlogUrl.fromTrustedSource('https://blog.naver.com/user/456')
      expect(a.equals(b)).toBe(false)
    })
  })

  describe('toString', () => {
    it('should return the URL string', () => {
      const url = 'https://velog.io/@user/my-post'
      const blogUrl = BlogUrl.fromTrustedSource(url)
      expect(blogUrl.toString()).toBe(url)
    })
  })
})
