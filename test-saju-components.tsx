/**
 * 사주 컴포넌트 렌더링 테스트
 * 백엔드 파이프라인 결과 (1988.08.23. 남자 양력, 오시)를 사용하여
 * 프론트엔드 컴포넌트가 정상적으로 렌더링되는지 확인
 */

import {
  SajuGrid,
  DaeunTimeline,
  convertPillar,
  convertSaju,
  convertDaeunList
} from '@/components/saju'
import type { PillarData, SajuPillars, DaeunItem } from '@/components/saju/types'

// 백엔드 파이프라인 결과 (test_e2e_result.json)
const backendData = {
  l1_result: {
    saju: {
      year_pillar: { gan: "무", ji: "진", ganji: "무진" },
      month_pillar: { gan: "경", ji: "신", ganji: "경신" },
      day_pillar: { gan: "경", ji: "술", ganji: "경술" },
      hour_pillar: { gan: "임", ji: "오", ganji: "임오" }
    },
    daeun: [
      { ganji: "신유", start_age: 5, end_age: 14 },
      { ganji: "임술", start_age: 15, end_age: 24 },
      { ganji: "계해", start_age: 25, end_age: 34 },
      { ganji: "갑자", start_age: 35, end_age: 44 },
      { ganji: "을축", start_age: 45, end_age: 54 },
      { ganji: "병인", start_age: 55, end_age: 64 },
      { ganji: "정묘", start_age: 65, end_age: 74 },
      { ganji: "무진", start_age: 75, end_age: 84 }
    ]
  }
}

export default function TestSajuComponents() {
  // 백엔드 데이터를 프론트엔드 타입으로 변환
  const sajuPillars: SajuPillars = convertSaju(backendData.l1_result.saju)
  const daeunList: DaeunItem[] = convertDaeunList(backendData.l1_result.daeun)

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1A1A1A] to-[#0A0A0A] p-8">
      <div className="max-w-4xl mx-auto space-y-12">

        {/* 제목 */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-white">
            사주 컴포넌트 테스트
          </h1>
          <p className="text-white/60">
            1988.08.23. 남자 양력, 오시
          </p>
        </div>

        {/* 사주 4주 그리드 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">
            사주 4주
          </h2>
          <SajuGrid pillars={sajuPillars} />
        </div>

        {/* 대운 타임라인 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">
            대운 타임라인
          </h2>
          <DaeunTimeline daeunList={daeunList} />
        </div>

        {/* 데이터 검증 */}
        <div className="space-y-4">
          <h2 className="text-2xl font-semibold text-white">
            변환된 데이터 검증
          </h2>
          <div className="bg-white/5 rounded-lg p-6 space-y-2 text-white/80 font-mono text-sm">
            <p>년주: {sajuPillars.year.cheongan} ({sajuPillars.year.cheongonOhang}) + {sajuPillars.year.jiji} ({sajuPillars.year.jijiOhang})</p>
            <p>월주: {sajuPillars.month.cheongan} ({sajuPillars.month.cheongonOhang}) + {sajuPillars.month.jiji} ({sajuPillars.month.jijiOhang})</p>
            <p>일주: {sajuPillars.day.cheongan} ({sajuPillars.day.cheongonOhang}) + {sajuPillars.day.jiji} ({sajuPillars.day.jijiOhang})</p>
            <p>시주: {sajuPillars.hour.cheongan} ({sajuPillars.hour.cheongonOhang}) + {sajuPillars.hour.jiji} ({sajuPillars.hour.jijiOhang})</p>
            <p className="pt-4">대운 개수: {daeunList.length}개</p>
            <p>첫 대운: {daeunList[0]?.ganji} ({daeunList[0]?.startAge}-{daeunList[0]?.endAge}세)</p>
          </div>
        </div>

      </div>
    </div>
  )
}
