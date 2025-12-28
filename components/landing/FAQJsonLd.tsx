import type { FAQ } from '@/types/landing'

interface FAQJsonLdProps {
  faqs: FAQ[]
}

/**
 * FAQ Schema (JSON-LD)
 * Google Rich Snippets용 구조화된 데이터
 * @see https://schema.org/FAQPage
 */
export function FAQJsonLd({ faqs }: FAQJsonLdProps) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
