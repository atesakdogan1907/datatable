export type FilterOperator = 'equals' | 'not_equals' | 'contains' | 'starts_with' | 'ends_with' | 'gt' | 'lt' | 'gte' | 'lte'

export interface ColumnFilter {
  operator: FilterOperator
  value: string
}

export type EditType = 'text' | 'number' | 'select' | 'textarea' | 'date' | 'checkbox' | 'email' | 'password'

export interface SelectOption {
  label: string
  value: any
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
  editType?: EditType
  required?: boolean
  validation?: (value: any, row?: TableData) => string | undefined
  options?: SelectOption[]
  editable?: boolean
  hiddenInForm?: boolean
  placeholder?: string
  helpText?: string
}

export type TableData = Record<string, any>

export type EditMode = 'modal' | 'inline' | 'none'

export interface ModalConfig {
  createTitle?: string
  editTitle?: string
  width?: 'sm' | 'md' | 'lg' | 'xl'
}