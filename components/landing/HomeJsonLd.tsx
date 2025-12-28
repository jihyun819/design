import type { FAQ } from '@/types/landing'
import type { FAQContent } from '@/types/landing-sections'

interface HomeJsonLdProps {
  faqContent?: FAQContent
}

/**
 * 홈페이지 JSON-LD 구조화된 데이터
 * @graph 패턴으로 Organization, WebSite, FAQPage 연결
 *
 * FAQ 데이터는 DB(landing_sections.faq)에서 관리
 */
export function HomeJsonLd({ faqContent }: HomeJsonLdProps) {
  // FAQ 데이터 추출 (DB 콘텐츠만 사용)
  const faqs: FAQ[] = faqContent?.items || []

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      // 1. Organization - 회사 정보
      {
        '@type': 'Organization',
        '@id': 'https://luckberry.kr/#organization',
        name: '럭키베리',
        alternateName: '주식회사 비해피',
        url: 'https://luckberry.kr',
        logo: {
          '@type': 'ImageObject',
          '@id': 'https://luckberry.kr/#logo',
          url: 'https://luckberry.kr/logo.png',
          contentUrl: 'https://luckberry.kr/logo.png',
          width: 512,
          height: 512,
          caption: '럭키베리 로고',
        },
        image: { '@id': 'https://luckberry.kr/#logo' },
        description: 'AI 기반 정밀 사주 분석 서비스. 전문 명리학자의 해석을 AI가 분석합니다.',
        email: 'setmefree15@naver.com',
        telephone: '070-4578-4998',
        address: {
          '@type': 'PostalAddress',
          streetAddress: '희망로46번길 45-11, 305호',
          addressLocality: '아산시',
          addressRegion: '충청남도',
          postalCode: '31522',
          addressCountry: 'KR',
        },
        founder: {
          '@type': 'Person',
          name: '이도경',
        },
        foundingDate: '2025',
        sameAs: [
          // 소셜 미디어 링크 추가 가능
        ],
      },
      // 2. WebSite - 사이트 정보 + 검색 기능
      {
        '@type': 'WebSite',
        '@id': 'https://luckberry.kr/#website',
        url: 'https://luckberry.kr',
        name: '럭키베리',
        description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요',
        publisher: { '@id': 'https://luckberry.kr/#organization' },
        inLanguage: 'ko-KR',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://luckberry.kr/blog?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      },
      // 3. WebPage - 현재 페이지 정보
      {
        '@type': 'WebPage',
        '@id': 'https://luckberry.kr/#webpage',
        url: 'https://luckberry.kr',
        name: '럭키베리 - AI 사주 운세 풀이',
        description: 'AI 기반 정밀 사주 분석으로 당신의 운세를 알아보세요. 재물운, 연애운, 건강운, 직업운 등 상세한 운세 풀이를 제공합니다.',
        isPartOf: { '@id': 'https://luckberry.kr/#website' },
        about: { '@id': 'https://luckberry.kr/#organization' },
        inLanguage: 'ko-KR',
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: 'https://luckberry.kr/og-default.png',
        },
      },
      // 4. FAQPage - FAQ 정보 (Google Rich Snippets)
      {
        '@type': 'FAQPage',
        '@id': 'https://luckberry.kr/#faq',
        isPartOf: { '@id': 'https://luckberry.kr/#webpage' },
        mainEntity: faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      // 5. Service - 제공 서비스
      {
        '@type': 'Service',
        '@id': 'https://luckberry.kr/#service',
        name: 'AI 사주 운세 분석',
        description: '전문 명리학자의 해석을 AI가 분석하여 정확하고 상세한 운세 분석을 제공합니다.',
        provider: { '@id': 'https://luckberry.kr/#organization' },
        serviceType: '사주 분석',
        areaServed: {
          '@type': 'Country',
          name: '대한민국',
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: '사주 분석 서비스',
          itemListElement: [
            {
              '@type': 'Offer',
              itemOffered: {
                '@type': 'Service',
                name: 'AI 사주 운세 풀이',
                description: '재물운, 연애운, 건강운, 직업운 등 상세 분석',
              },
            },
          ],
        },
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
