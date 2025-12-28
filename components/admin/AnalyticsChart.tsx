'use client'

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts'
import { DailyStats } from '@/types/admin'

interface AnalyticsChartProps {
  data: DailyStats[]
  type?: 'line' | 'area'
}

export function AnalyticsChart({ data, type = 'line' }: AnalyticsChartProps) {
  if (type === 'area') {
    return (
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="date" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="revenue"
            stackId="1"
            stroke="#8b5cf6"
            fill="#8b5cf6"
            name="매출"
          />
          <Area
            type="monotone"
            dataKey="payments"
            stackId="2"
            stroke="#3b82f6"
            fill="#3b82f6"
            name="결제 수"
          />
        </AreaChart>
      </ResponsiveContainer>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="payments" stroke="#3b82f6" name="결제 수" />
        <Line type="monotone" dataKey="reports_completed" stroke="#10b981" name="완료 보고서" />
        <Line type="monotone" dataKey="new_users" stroke="#8b5cf6" name="신규 회원" />
      </LineChart>
    </ResponsiveContainer>
  )
}
