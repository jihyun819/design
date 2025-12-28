'use client'

import { ReactNode } from 'react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui-base/tabs'
import { BarChart3, LayoutTemplate } from 'lucide-react'

interface SettingsTabsProps {
  landingStatsForm: ReactNode
  floatingBannerForm: ReactNode
}

export function SettingsTabs({ landingStatsForm, floatingBannerForm }: SettingsTabsProps) {
  return (
    <Tabs defaultValue="landing-stats" className="w-full">
      <TabsList className="grid w-full grid-cols-2 max-w-md mb-6">
        <TabsTrigger value="landing-stats">
          <BarChart3 className="size-4" />
          랜딩 페이지 통계
        </TabsTrigger>
        <TabsTrigger value="floating-banner">
          <LayoutTemplate className="size-4" />
          하단 플로팅 배너
        </TabsTrigger>
      </TabsList>

      <TabsContent value="landing-stats">
        {landingStatsForm}
      </TabsContent>

      <TabsContent value="floating-banner">
        {floatingBannerForm}
      </TabsContent>
    </Tabs>
  )
}
