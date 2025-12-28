'use client'

import { ReactNode } from 'react'
import Image from 'next/image'
import { getSectionImage, SECTION_BORDER_IMAGES } from '@/constants/report-section-images'

interface ReportSectionProps {
  section: {
    id: string
    title: string
    content: string
  }
  index?: number
}

// 섹션별 아이콘 매핑
const sectionIcons: Record<string, string> = {
  'overview': '☯',
  'personality': '✦',
  'career': '⚡',
  'wealth': '◈',
  'relationship': '❤',
  'health': '☘',
  'yearly': '☽',
  'monthly': '✧',
  'advice': '✿',
  'summary': '◇',
}

// 기본 아이콘 순환
const defaultIcons = ['✦', '◇', '☯', '⚡', '◈', '✧', '☽', '✿']

export default function ReportSection({ section, index = 0 }: ReportSectionProps) {
  // 섹션 이미지 가져오기
  const sectionImage = getSectionImage(section.id, section.title, index)

  // 섹션 아이콘 결정
  const getIcon = () => {
    const lowerTitle = section.title.toLowerCase()
    for (const [key, icon] of Object.entries(sectionIcons)) {
      if (lowerTitle.includes(key) || section.id.toLowerCase().includes(key)) {
        return icon
      }
    }
    return defaultIcons[index % defaultIcons.length]
  }

  // 인라인 텍스트 스타일 처리 (bold, italic, inline code)
  const renderInlineStyles = (text: string): ReactNode => {
    const boldRegex = /\*\*(.+?)\*\*/g
    const italicRegex = /(?<!\*)\*(?!\*)(.+?)(?<!\*)\*(?!\*)/g
    const codeRegex = /`([^`]+)`/g

    const allMatches: Array<{
      index: number
      length: number
      type: 'bold' | 'italic' | 'code'
      content: string
    }> = []

    let match
    while ((match = boldRegex.exec(text)) !== null) {
      allMatches.push({ index: match.index, length: match[0].length, type: 'bold', content: match[1] })
    }
    while ((match = italicRegex.exec(text)) !== null) {
      allMatches.push({ index: match.index, length: match[0].length, type: 'italic', content: match[1] })
    }
    while ((match = codeRegex.exec(text)) !== null) {
      allMatches.push({ index: match.index, length: match[0].length, type: 'code', content: match[1] })
    }

    allMatches.sort((a, b) => a.index - b.index || b.length - a.length)

    const filteredMatches: typeof allMatches = []
    let lastEnd = -1
    for (const m of allMatches) {
      if (m.index >= lastEnd) {
        filteredMatches.push(m)
        lastEnd = m.index + m.length
      }
    }

    if (filteredMatches.length === 0) {
      return text
    }

    const elements: ReactNode[] = []
    let lastIndex = 0
    let key = 0

    for (const m of filteredMatches) {
      // 매치 이전 텍스트
      if (m.index > lastIndex) {
        elements.push(text.slice(lastIndex, m.index))
      }

      // 매치된 요소
      if (m.type === 'bold') {
        elements.push(
          <strong key={key++} className="font-semibold text-[#F5EFE6]">
            {m.content}
          </strong>
        )
      } else if (m.type === 'italic') {
        elements.push(
          <em key={key++} className="text-[#F5EFE6]/80 italic">
            {m.content}
          </em>
        )
      } else if (m.type === 'code') {
        elements.push(
          <code key={key++} className="px-1.5 py-0.5 bg-[#2D2D44] text-[#D4B896] rounded text-sm font-mono">
            {m.content}
          </code>
        )
      }

      lastIndex = m.index + m.length
    }

    // 남은 텍스트
    if (lastIndex < text.length) {
      elements.push(text.slice(lastIndex))
    }

    return <>{elements}</>
  }

  // 마크다운 렌더링
  const renderContent = (content: string) => {
    const lines = content.split('\n')
    const elements: ReactNode[] = []
    let listItems: ReactNode[] = []
    let blockquoteLines: string[] = []
    let isInList = false
    let isInBlockquote = false

    const flushList = () => {
      if (listItems.length > 0) {
        elements.push(
          <ul key={`list-${elements.length}`} className="space-y-3 my-5 md:space-y-2 md:my-4">
            {listItems}
          </ul>
        )
        listItems = []
        isInList = false
      }
    }

    const flushBlockquote = () => {
      if (blockquoteLines.length > 0) {
        elements.push(
          <blockquote
            key={`blockquote-${elements.length}`}
            className="my-6 pl-4 py-3 border-l-2 border-[#C5A572] bg-[#2D2D44]/50 rounded-r-lg"
          >
            <div className="space-y-2">
              {blockquoteLines.map((line, i) => (
                <p key={i} className="text-[#F5EFE6]/90 italic leading-relaxed">
                  {renderInlineStyles(line)}
                </p>
              ))}
            </div>
          </blockquote>
        )
        blockquoteLines = []
        isInBlockquote = false
      }
    }

    lines.forEach((line, index) => {
      const trimmedLine = line.trim()

      // 빈 줄 처리 - 모바일 가독성을 위한 간격 증가
      if (trimmedLine === '') {
        flushList()
        flushBlockquote()
        elements.push(<div key={`space-${index}`} className="h-3 md:h-2" />)
        return
      }

      // 수평선 처리
      if (trimmedLine === '---' || trimmedLine === '***' || trimmedLine === '___') {
        flushList()
        flushBlockquote()
        elements.push(
          <div key={`hr-${index}`} className="my-6 divider-gold" />
        )
        return
      }

      // 블록인용문 처리
      if (trimmedLine.startsWith('> ')) {
        flushList()
        isInBlockquote = true
        blockquoteLines.push(trimmedLine.replace(/^>\s*/, ''))
        return
      } else if (isInBlockquote) {
        flushBlockquote()
      }

      // H1 처리
      if (trimmedLine.startsWith('# ')) {
        flushList()
        elements.push(
          <h1
            key={`h1-${index}`}
            className="text-2xl font-bold mt-8 mb-4 text-gold-gradient font-serif tracking-tight"
          >
            {renderInlineStyles(trimmedLine.replace(/^#\s*/, ''))}
          </h1>
        )
        return
      }

      // H2 처리 - 모바일 계층 구조 강화
      if (trimmedLine.startsWith('## ')) {
        flushList()
        elements.push(
          <div key={`h2-wrapper-${index}`} className="mt-10 mb-5 md:mt-8 md:mb-4">
            <h2 className="text-lg md:text-xl font-bold text-[#D4B896] font-serif tracking-tight flex items-center gap-2.5">
              <span className="text-[#C5A572] text-sm">◆</span>
              {renderInlineStyles(trimmedLine.replace(/^##\s*/, ''))}
            </h2>
            <div className="mt-3 h-px bg-gradient-to-r from-[#C5A572]/50 via-[#C5A572]/30 to-transparent w-3/4" />
          </div>
        )
        return
      }

      // H3 처리 - 모바일 간격 개선
      if (trimmedLine.startsWith('### ')) {
        flushList()
        elements.push(
          <h3
            key={`h3-${index}`}
            className="text-base md:text-lg font-semibold mt-7 mb-3 md:mt-6 text-[#F5EFE6] font-serif flex items-center gap-2"
          >
            <span className="text-[#C5A572]/70 text-sm">▸</span>
            {renderInlineStyles(trimmedLine.replace(/^###\s*/, ''))}
          </h3>
        )
        return
      }

      // H4 처리 - 모바일 간격 개선
      if (trimmedLine.startsWith('#### ')) {
        flushList()
        elements.push(
          <h4
            key={`h4-${index}`}
            className="text-[15px] md:text-base font-medium mt-5 mb-2 md:mt-4 text-[#F5EFE6]/90"
          >
            {renderInlineStyles(trimmedLine.replace(/^####\s*/, ''))}
          </h4>
        )
        return
      }

      // 리스트 아이템 처리 - 모바일 가독성 개선
      if (trimmedLine.startsWith('- ') || trimmedLine.startsWith('* ')) {
        isInList = true
        const content = trimmedLine.replace(/^[-*]\s*/, '')
        listItems.push(
          <li key={`li-${index}`} className="flex items-start gap-3 text-[#F5EFE6]/90 leading-[1.9] md:leading-relaxed">
            <span className="text-[#C5A572] mt-2 text-xs flex-shrink-0">◆</span>
            <span className="text-[17px] md:text-base break-keep">{renderInlineStyles(content)}</span>
          </li>
        )
        return
      }

      // 숫자 리스트 처리
      const numberedMatch = trimmedLine.match(/^(\d+)\.\s*(.*)/)
      if (numberedMatch) {
        flushList()
        elements.push(
          <div key={`ol-${index}`} className="flex items-start gap-3 my-2">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#C5A572]/20 text-[#D4B896] text-sm flex items-center justify-center font-medium">
              {numberedMatch[1]}
            </span>
            <span className="text-[#F5EFE6]/85 leading-relaxed pt-0.5">
              {renderInlineStyles(numberedMatch[2])}
            </span>
          </div>
        )
        return
      }

      // 리스트가 끝났으면 flush
      if (isInList) {
        flushList()
      }

      // 일반 텍스트 - 모바일 가독성 개선
      elements.push(
        <p
          key={`p-${index}`}
          className="text-[#F5EFE6]/90 text-[17px] md:text-base leading-[1.95] md:leading-[1.85] break-keep mb-4"
        >
          {renderInlineStyles(trimmedLine)}
        </p>
      )
    })

    // 남은 리스트/블록인용 flush
    flushList()
    flushBlockquote()

    return elements
  }

  return (
    <div className="card-mystic p-0 overflow-hidden transition-colors hover:border-[#C5A572]/40">
      {/* 섹션 이미지와 제목 */}
      {sectionImage ? (
        <div className="px-6 pt-6">
          {/* 이미지 카드 */}
          <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden border border-[#C5A572]/20 bg-[#1A1A2E]/50">
            <Image
              src={sectionImage}
              alt={`${section.title} 이미지`}
              fill
              className="object-contain"
              sizes="(max-width: 768px) 100vw, 400px"
              priority={index < 2} // 첫 두 섹션은 우선 로딩
            />
            
            {/* 이미지 하단 제목 영역 - 피그마 디자인 기준 (top: 536px / 657px = 약 82%) */}
            <div className="absolute bottom-[18%] left-1/2 -translate-x-1/2 flex flex-col items-center justify-center gap-2 w-[272px]">
              {/* Part 번호 라벨 */}
              <span className="text-white text-base font-normal tracking-tight">
                Part {index + 1}.
              </span>
              {/* 섹션 제목 */}
              <h2 className="text-white text-xl font-semibold text-center leading-[140%] tracking-tight">
                {section.title}
              </h2>
            </div>
          </div>
        </div>
      ) : (
        /* 이미지가 없을 때는 기존 헤더 표시 */
        <div className="px-6 pt-6 pb-4">
          <div className="flex items-center gap-4">
            {/* 아이콘 */}
            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-gradient-to-br from-[#C5A572]/20 to-[#D4B896]/10 flex items-center justify-center border border-[#C5A572]/30">
              <span className="text-lg text-[#D4B896]">{getIcon()}</span>
            </div>

            {/* 제목 */}
            <div className="flex-1">
              <h2 className="text-xl md:text-2xl font-bold text-gold-gradient font-serif tracking-tight">
                {section.title}
              </h2>
            </div>
          </div>
        </div>
      )}

      {/* 상단 연꽃 보더 */}
      <div className="px-4 py-2">
        <div className="relative w-full h-[63px]">
          <Image
            src={SECTION_BORDER_IMAGES.top}
            alt=""
            fill
            className="object-contain"
            sizes="359px"
          />
        </div>
      </div>

      {/* 섹션 내용 */}
      <div className="px-6 py-6 break-keep">
        <div className="max-w-none">
          {renderContent(section.content)}
        </div>
      </div>

      {/* 하단 연꽃 보더 */}
      <div className="px-4 py-2">
        <div className="relative w-full h-[63px]">
          <Image
            src={SECTION_BORDER_IMAGES.bottom}
            alt=""
            fill
            className="object-contain"
            sizes="359px"
          />
        </div>
      </div>
    </div>
  )
}
