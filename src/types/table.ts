export type FilterOperator = 'equals' | 'not_equals' | 'contains' | 'starts_with' | 'ends_with' | 'gt' | 'lt' | 'gte' | 'lte'

export interface ColumnFilter {
  operator: FilterOperator
  value: string
}

export interface TableColumn {
  key: string
  label: string
  width?: string
  align?: 'left' | 'right' | 'center'
  headerAlign?: 'left' | 'right' | 'center'
  format?: 'number' | 'currency' | 'date'
  aggregate?: 'count' | 'sum' | 'avg' | 'min' | 'max'
  className?: string
  sortable?: boolean
  filterable?: boolean
  groupable?: boolean
  render?: (row: TableData, level?: number) => React.ReactNode
  actions?: (row: TableData) => React.ReactNode
}

export type TableData = Record<string, any>