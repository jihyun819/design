/**
 * Common Types
 *
 * 관리자 페이지 공통 유틸리티 타입
 */

// ============ 데이터 테이블 (Data Table) ============
export interface DataTablePagination {
  page: number
  per_page: number
  total: number
  total_pages: number
}

export interface DataTableFilters {
  search?: string
  status?: string
  date_from?: string
  date_to?: string
  [key: string]: string | undefined
}

// ============ 차트 데이터 (Chart Data) ============
export interface ChartDataPoint {
  name: string
  value: number
  label?: string
}

export interface LineChartData {
  date: string
  [key: string]: string | number
}
