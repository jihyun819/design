import { BlogPost } from '@/types/blog'

interface BlogJsonLdProps {
  post: BlogPost
  url: string
}

export function BlogJsonLd({ post, url }: BlogJsonLdProps) {
  const imageUrl = post.og_image_url || 'https://luckberry.kr/og-default.png'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      // 1. WebSite Schema - 사이트 전체 정보
      {
        '@type': 'WebSite',
        '@id': 'https://luckberry.kr/#website',
        url: 'https://luckberry.kr',
        name: '럭키베리',
        description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요',
        publisher: { '@id': 'https://luckberry.kr/#organization' },
        inLanguage: 'ko-KR',
      },
      // 2. Organization Schema - 조직/브랜드 정보
      {
        '@type': 'Organization',
        '@id': 'https://luckberry.kr/#organization',
        name: '럭키베리',
        url: 'https://luckberry.kr',
        logo: {
          '@type': 'ImageObject',
          '@id': 'https://luckberry.kr/#logo',
          url: 'https://luckberry.kr/logo.png',
          width: 512,
          height: 512,
          caption: '럭키베리',
        },
        image: { '@id': 'https://luckberry.kr/#logo' },
        description: 'AI 기반 사주 운세 분석 서비스',
      },
      // 3. WebPage Schema - 현재 페이지 정보
      {
        '@type': 'WebPage',
        '@id': `${url}#webpage`,
        url: url,
        name: post.seo_title || post.title,
        description: post.seo_description || post.excerpt || '',
        isPartOf: { '@id': 'https://luckberry.kr/#website' },
        primaryImageOfPage: { '@id': `${url}#primaryimage` },
        datePublished: post.published_at || post.created_at,
        dateModified: post.updated_at || post.created_at,
        inLanguage: 'ko-KR',
        breadcrumb: { '@id': `${url}#breadcrumb` },
      },
      // 4. ImageObject Schema - 대표 이미지
      {
        '@type': 'ImageObject',
        '@id': `${url}#primaryimage`,
        url: imageUrl,
        width: 1200,
        height: 630,
        caption: post.title,
      },
      // 5. BlogPosting Schema - 블로그 글 정보 (Article 대신 BlogPosting 사용)
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        isPartOf: { '@id': `${url}#webpage` },
        headline: post.title,
        description: post.seo_description || post.excerpt || '',
        image: { '@id': `${url}#primaryimage` },
        datePublished: post.published_at || post.created_at,
        dateModified: post.updated_at || post.created_at,
        author: { '@id': 'https://luckberry.kr/#organization' },
        publisher: { '@id': 'https://luckberry.kr/#organization' },
        mainEntityOfPage: { '@id': `${url}#webpage` },
        inLanguage: 'ko-KR',
        keywords: post.seo_keywords || '사주, 운세, 명리학',
        articleSection: post.category?.name || '사주 운세',
        wordCount: post.content?.split(/\s+/).length || 0,
      },
      // 6. BreadcrumbList Schema - 경로 탐색 (검색결과에 표시됨)
      {
        '@type': 'BreadcrumbList',
        '@id': `${url}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: '홈',
            item: 'https://luckberry.kr',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: '블로그',
            item: 'https://luckberry.kr/blog',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: post.title,
            item: url,
          },
        ],
      },
    ],
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
