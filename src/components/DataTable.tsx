import React, { useState, useMemo, useCallback, useEffect } from 'react'
import type { TableColumn, TableData, EditMode, ModalConfig } from '../types/table'
import { useDataTable } from '../hooks/useDataTable'
import FilterPopup from './FilterPopup'
import { getCellValue, formatValue } from '../utils/DataHelpers'
import * as XLSX from 'xlsx'
import {
  Search, Loader2,
  ArrowUpDown, Filter, ChevronDown, Layers, ArrowUp, ArrowDown,
  Download, Database, RefreshCw, Eye, Plus,
  ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight,
  Edit, Trash2, X
} from 'lucide-react'
import { FormModal } from './FormModal'
import { ConfirmModal } from './ConfirmModal'
import { Button } from './ui/Button'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { Textarea } from './ui/Textarea'
import { DateInput } from './ui/DateInput'
import { Checkbox } from './ui/Checkbox'
import { useTableForm, type FormFieldConfig } from '../hooks/useTableForm'

const normalizeWidth = (width?: string, isModal = false): string => {
  if (!width) return isModal ? 'w-48' : 'w-auto'
  if (width.startsWith('w-')) return width
  return `w-[${width}]`
}

interface GroupRowProps {
  item: any
  level: number
  columns: TableColumn[]
  detailColumns?: TableColumn[]
  expandedGroups: Set<string>
  dt: ReturnType<typeof useDataTable>
  toggleGroup: (id: string) => void
  isColumnNumeric: (key: string) => boolean
  onDetailClick?: (row: TableData) => void
}

const GroupRow: React.FC<GroupRowProps> = ({
  item,
  level,
  columns,
  detailColumns,
  expandedGroups,
  dt,
  toggleGroup,
  isColumnNumeric,
  onDetailClick,
}) => {
  const isExpanded = expandedGroups.has(item.id)
  const groupColumn = columns.find(c => c.key === item.groupKey)
  const groupLabel = groupColumn ? groupColumn.label : item.groupKey

  const colSpan = columns.length + (detailColumns ? 1 : 0)

  return (
    <React.Fragment key={item.id}>
      <tr
        className={`bg-slate-100/70 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors cursor-pointer ${level > 0 ? 'border-t border-slate-200 dark:border-slate-700' : ''}`}
        onClick={() => toggleGroup(item.id)}
      >
        <td colSpan={colSpan} className="p-3 text-sm font-bold text-slate-700 dark:text-slate-300 whitespace-nowrap overflow-hidden text-ellipsis" style={{ paddingLeft: `${16 + level * 20}px` }}>
          <div className="flex items-center gap-2">
            <ChevronDown size={16} className={`text-slate-500 dark:text-slate-400 transition-transform ${isExpanded ? 'rotate-0' : '-rotate-90'}`} />
            <span className="text-indigo-600 dark:text-indigo-400">{groupLabel}:</span>
            <span>{item.groupValue || '-'}</span>
            <span className="text-slate-400 dark:text-slate-500 text-xs">({item.children.length} {level === dt.groupingKeys.length - 1 ? 'öğe' : 'grup'})</span>
          </div>
        </td>
      </tr>
      {isExpanded && item.children.map((child: any) => (
        child.isGroup
          ? <GroupRow key={child.id} item={child} level={level + 1} columns={columns} detailColumns={detailColumns} expandedGroups={expandedGroups} dt={dt} toggleGroup={toggleGroup} isColumnNumeric={isColumnNumeric} />
          : <DataRow key={child.id || child.Id} item={child} level={level + 1} columns={columns} detailColumns={detailColumns} dt={dt} isColumnNumeric={isColumnNumeric} onDetailClick={onDetailClick} />
      ))}
    </React.Fragment>
  )
}

interface DataRowProps {
  item: TableData
  level: number
  columns: TableColumn[]
  detailColumns?: TableColumn[]
  dt: ReturnType<typeof useDataTable>
  isColumnNumeric: (key: string) => boolean
  onEdit?: (row: TableData) => void
  onDelete?: (row: TableData) => void
  onDetailClick?: (row: TableData) => void
  editMode?: EditMode
}

const DataRow: React.FC<DataRowProps> = ({ item, level, columns, detailColumns, dt, isColumnNumeric, onEdit, onDelete, onDetailClick, editMode }) => {
  let calculatedPaddingLeft = 16
  if (level > 0) {
    calculatedPaddingLeft += level * 20
  }

  const showActions = editMode !== 'none' && (onEdit || onDelete)

  return (
    <tr key={item.id || item.Id} className="hover:bg-indigo-50/30 dark:hover:bg-slate-700/30 transition-colors group text-slate-600 dark:text-slate-300">
      {detailColumns && (
        <td className="px-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis w-10">
          <button onClick={(e) => { e.stopPropagation(); onDetailClick?.(item); }} className="p-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-600 hover:text-white transition-all shadow-sm hover:shadow-indigo-200 dark:hover:shadow-none cursor-pointer">
            <Eye size={12} />
          </button>
        </td>
      )}
      {columns.map(col => {
        const cellVal = getCellValue(item, col.key)
        const numericCol = isColumnNumeric(col.key)

        return (
          <td key={col.key} className={`pr-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis ${normalizeWidth(col.width)} ${col.align ? `text-${col.align}` : (numericCol ? 'text-right' : 'text-left')}`} style={{ paddingLeft: `${calculatedPaddingLeft}px` }}>
            <span className={`text-[12px] font-medium ${dt.columnFilters[col.key] ? 'text-indigo-700 dark:text-indigo-300 font-bold' : ''} ${col.className || ''}`}>
              {col.actions ? col.actions(item) : (col.render ? col.render(item, level) : (cellVal === null || cellVal === undefined || cellVal === '' ? '-' : String(cellVal)))}
            </span>
          </td>
        )
      })}
      {showActions && (
        <td className="px-4 py-3 whitespace-nowrap text-center w-[100px]">
          <div className="flex items-center justify-center gap-1.5">
            {onEdit && (
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(item); }}
                className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="Düzenle"
                aria-label="Düzenle"
              >
                <Edit size={14} />
              </button>
            )}
            {onDelete && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(item); }}
                className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
                title="Sil"
                aria-label="Sil"
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </td>
      )}
    </tr>
  )
}

interface DataTableProps {
  columns: TableColumn[]
  data: TableData[]
  isLoading: boolean
  error?: string | null
  onReload?: () => void
  onAdd?: () => void
  addButtonLabel?: string
  enableSorting?: boolean
  enableFiltering?: boolean
  enableGrouping?: boolean
  initialGroupingKeys?: string[]
  enablePagination?: boolean
  globalSearchPlaceholder?: string
  enableExcelExport?: boolean
  showHeader?: boolean
  title?: string
  description?: string
  detailColumns?: TableColumn[]
  detailEndpoint?: string
  detailKey?: string
  onDetailFetch?: (id: string | number) => Promise<any[]>
  editMode?: EditMode
  onSave?: (data: TableData) => Promise<void>
  onUpdate?: (data: TableData) => Promise<void>
  onDelete?: (id: string | number) => Promise<void>
  modalConfig?: ModalConfig
}

const DataTable: React.FC<DataTableProps> = ({
  columns,
  data,
  isLoading,
  error,
  onReload,
  onAdd,
  addButtonLabel = 'Yeni Kayıt',
  enableSorting = true,
  enableFiltering = true,
  enableGrouping = false,
  initialGroupingKeys = [],
  enablePagination = true,
  enableExcelExport = false,
  showHeader = false,
  title,
  description,
  globalSearchPlaceholder = "Tabloda hızlı ara...",
  detailColumns,
  detailKey,
  onDetailFetch,
  editMode = 'none',
  onSave,
  onUpdate,
  onDelete,
  modalConfig,
}) => {
  const [activeFilterPopup, setActiveFilterPopup] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingRow, setEditingRow] = useState<TableData | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deletingRow, setDeletingRow] = useState<TableData | null>(null)
  const [detailData, setDetailData] = useState<any[] | null>(null)
  const [isDetailLoading, setIsDetailLoading] = useState(false)
  const [isDetailVisible, setIsDetailVisible] = useState(false)
  const [detailSortConfig, setDetailSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' | null }>({ key: '', direction: null })
  const [selectedRow, setSelectedRow] = useState<TableData | null>(null)

  const dt = useDataTable(data, initialGroupingKeys)

  const isNumeric = (val: any) => val !== null && val !== undefined && val !== '' && !isNaN(parseFloat(String(val).replace(',', '.'))) && isFinite(Number(String(val).replace(',', '.')))

  const isColumnNumeric = (key: string) => {
    const col = columns.find(c => c.key === key)
    if (col?.align === 'right') return true
    if (!data || data.length === 0) return false
    const sample = data.slice(0, 10)
    return sample.some(row => isNumeric(getCellValue(row, key)))
  }

  const getFieldConfig = useCallback((): FormFieldConfig[] => {
    return columns
      .filter(col => col.editable !== false && !col.hiddenInForm && !col.actions)
      .map(col => ({
        key: col.key,
        required: col.required,
        validation: col.validation,
      }))
  }, [columns])

  const getInitialValues = useCallback((row?: TableData): TableData => {
    const initial: TableData = {}
    columns
      .filter(col => col.editable !== false && !col.hiddenInForm && !col.actions)
      .forEach(col => {
        initial[col.key] = row ? getCellValue(row, col.key) : ''
      })
    return initial
  }, [columns])

  const formFields = useMemo(() => getFieldConfig(), [columns])
  const initialValues = useMemo(() => getInitialValues(editingRow || undefined), [editingRow, columns])

  const form = useTableForm({
    initialValues,
    fields: formFields,
    onSubmit: async (values) => {
      if (editingRow) {
        await onUpdate?.({ ...editingRow, ...values })
      } else {
        await onSave?.(values)
      }
    },
    validateOnChange: false,
    validateOnBlur: true,
  })

  useEffect(() => {
    if (editingRow && showEditModal) {
      form.resetForm(getInitialValues(editingRow))
    } else if (!editingRow && showCreateModal) {
      form.resetForm(getInitialValues())
    }
  }, [editingRow, showEditModal, showCreateModal, getInitialValues])

  useEffect(() => {
    if (detailColumns && !onDetailFetch) {
      console.warn("[portal-datatable] detailColumns belirtilmiş ancak onDetailFetch prop'u verilmedi. Detay verisi çekilmeyecek.")
    }
  }, [detailColumns, onDetailFetch])

  const aggregates = useMemo(() => {
    const hasAggregates = columns.some(col => col.aggregate)
    if (!hasAggregates || !dt.groupedOrSortedData) return null

    const flatten = (items: any[]): any[] => {
      let flat: any[] = []
      items.forEach(item => {
        if (item.isGroup) {
          flat = flat.concat(flatten(item.children))
        } else {
          flat.push(item)
        }
      })
      return flat
    }

    const flatData = flatten(dt.groupedOrSortedData)
    const result: Record<string, number> = {}

    columns.forEach(col => {
      if (!col.aggregate) return

      const values = flatData.map(row => {
        const val = getCellValue(row, col.key)
        if (typeof val === 'string') return parseFloat(val.replace(/\./g, '').replace(',', '.'))
        return Number(val)
      }).filter(val => !isNaN(val))

      if (col.aggregate === 'count') result[col.key] = values.length
      else if (col.aggregate === 'sum') result[col.key] = values.reduce((a, b) => a + b, 0)
      else if (col.aggregate === 'avg') result[col.key] = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0
      else if (col.aggregate === 'min') result[col.key] = values.length ? Math.min(...values) : 0
      else if (col.aggregate === 'max') result[col.key] = values.length ? Math.max(...values) : 0
    })
    return result
  }, [dt.groupedOrSortedData, columns])

  const handleToggleGroupColumn = (colKey: string) => {
    if (dt.groupingKeys.includes(colKey)) {
      dt.setGroupingKeys(prev => prev.filter(key => key !== colKey))
    } else {
      dt.setGroupingKeys(prev => [...prev, colKey])
    }
    setExpandedGroups(new Set())
  }

  const toggleGroup = (groupId: string) => {
    setExpandedGroups(prev => {
      const newExpanded = new Set(prev)
      if (newExpanded.has(groupId)) {
        newExpanded.delete(groupId)
      } else {
        newExpanded.add(groupId)
      }
      return newExpanded
    })
  }

  const handleDetailClick = async (row: TableData) => {
    if (!detailKey) return
    const id = getCellValue(row, detailKey)
    if (!id) return

    setSelectedRow(row)
    setIsDetailVisible(true)
    setIsDetailLoading(true)
    setDetailData(null)
    setDetailSortConfig({ key: '', direction: null })

    if (onDetailFetch) {
      try {
        const result = await onDetailFetch(id)
        const normalized = normalizeDetailResult(result)
        setDetailData(Array.isArray(normalized) ? normalized : (normalized ? [normalized] : []))
      } catch (err) {
        console.error("Detail load error:", err)
      } finally {
        setIsDetailLoading(false)
      }
    } else {
      setIsDetailLoading(false)
    }
  }

  const normalizeDetailResult = (result: any): any[] | any => {
    if (!result) return []
    if (Array.isArray(result)) return result
    if (result.recordset && Array.isArray(result.recordset)) return result.recordset
    if (result.data && Array.isArray(result.data)) return result.data
    if (result.items && Array.isArray(result.items)) return result.items
    if (result.results && Array.isArray(result.results)) return result.results
    return result
  }

  const requestDetailSort = (key: string) => {
    setDetailSortConfig(prev => {
      if (prev.key === key) {
        if (prev.direction === 'asc') return { key, direction: 'desc' }
        return { key, direction: null }
      }
      return { key, direction: 'asc' }
    })
  }

  const sortedDetailData = useMemo(() => {
    if (!detailData) return []
    if (!detailSortConfig.key || !detailSortConfig.direction) return detailData
    return [...detailData].sort((a, b) => {
      const aVal = getCellValue(a, detailSortConfig.key)
      const bVal = getCellValue(b, detailSortConfig.key)
      if (aVal < bVal) return detailSortConfig.direction === 'asc' ? -1 : 1
      if (aVal > bVal) return detailSortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [detailData, detailSortConfig])

  const trToEn = (str: string) => {
    return str
      .replace(/Ğ/g, 'G').replace(/ğ/g, 'g').replace(/Ü/g, 'U').replace(/ü/g, 'u')
      .replace(/Ş/g, 'S').replace(/ş/g, 's').replace(/İ/g, 'I').replace(/ı/g, 'i')
      .replace(/Ö/g, 'O').replace(/ö/g, 'o').replace(/Ç/g, 'C').replace(/ç/g, 'c')
  }

  const exportToExcel = () => {
    if (!dt.groupedOrSortedData || dt.groupedOrSortedData.length === 0) return
    try {
      const flattenData = (items: any[]): TableData[] => {
        let flat: TableData[] = []
        items.forEach(item => {
          if (item.isGroup) {
            flat = flat.concat(flattenData(item.children))
          } else {
            flat.push(item)
          }
        })
        return flat
      }

      const dataToExport = enableGrouping && dt.groupingKeys.length > 0
        ? flattenData(dt.groupedOrSortedData)
        : dt.groupedOrSortedData

      const worksheetData = dataToExport.map(row => {
        const newRow: Record<string, any> = {}
        columns.forEach(col => {
          const rawVal = getCellValue(row, col.key)

          if (rawVal === null || rawVal === undefined || rawVal === '') {
            newRow[col.label] = '-'
            return
          }

          if (col.format === 'number' || col.format === 'currency') {
            let num = NaN
            if (typeof rawVal === 'number') {
              num = rawVal
            } else if (typeof rawVal === 'string') {
              const cleanVal = rawVal.replace(/\./g, '').replace(',', '.')
              num = parseFloat(cleanVal)
            }

            if (!isNaN(num)) {
              newRow[col.label] = num
              return
            }
          }

          if (col.format === 'date') {
            const date = new Date(rawVal)
            if (!isNaN(date.getTime())) {
              newRow[col.label] = date
              return
            }
          }

          newRow[col.label] = rawVal
        })
        return newRow
      })
      const worksheet = XLSX.utils.json_to_sheet(worksheetData)

      if (worksheet['!ref']) {
        const range = XLSX.utils.decode_range(worksheet['!ref'])
        for (let C = range.s.c; C <= range.e.c; ++C) {
          const headerAddress = XLSX.utils.encode_cell({ r: 0, c: C })
          const headerCell = worksheet[headerAddress]

          if (headerCell && headerCell.v) {
            const col = columns.find(c => c.label === headerCell.v)
            if (col) {
              for (let R = range.s.r + 1; R <= range.e.r; ++R) {
                const cellAddress = XLSX.utils.encode_cell({ r: R, c: C })
                const cell = worksheet[cellAddress]
                if (!cell || cell.v === null || cell.v === undefined) continue

                if ((col.format === 'number' || col.format === 'currency') && cell.t === 'n') {
                  cell.z = '#,##0.00'
                } else if (col.format === 'date' && (cell.t === 'd' || cell.t === 'n')) {
                  cell.z = 'dd/mm/yyyy'
                }
              }
            }
          }
        }
      }

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, "Rapor")
      const dateStr = new Date().toISOString().split('T')[0]
      const safeTitle = title ? trToEn(title).replace(/[^a-z0-9]/gi, '_').toLowerCase().replace(/_+/g, '_') : 'rapor'
      XLSX.writeFile(workbook, `${safeTitle}_${dateStr}.xlsx`)
    } catch (err) { console.error("Excel Export Error:", err) }
  }

  const hasActiveFilters = (enableFiltering && Object.keys(dt.columnFilters).length > 0) || (enableGrouping && dt.groupingKeys.length > 0)
  const showToolbar = showHeader || enableExcelExport || onReload || hasActiveFilters || (editMode !== 'none' && onSave)

  const rowsToRender = enablePagination ? dt.displayData : (dt.groupedOrSortedData || [])

  const renderFormField = (col: TableColumn) => {
    const fieldProps = form.getFieldProps(col.key)
    const isRequired = col.required

    switch (col.editType) {
      case 'number':
        return (
          <Input
            key={col.key}
            type="number"
            label={col.label}
            placeholder={col.placeholder}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
            step="any"
            min={0}
          />
        )
      case 'select':
        return (
          <Select
            key={col.key}
            label={col.label}
            placeholder={col.placeholder || 'Seçiniz...'}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            options={col.options || []}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
          />
        )
      case 'textarea':
        return (
          <Textarea
            key={col.key}
            label={col.label}
            placeholder={col.placeholder}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
            rows={4}
          />
        )
      case 'date':
        return (
          <DateInput
            key={col.key}
            label={col.label}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
          />
        )
      case 'checkbox':
        return (
          <Checkbox
            key={col.key}
            label={col.label}
            helpText={col.helpText}
            checked={Boolean(fieldProps.value)}
            onChange={(e) => fieldProps.onChange(e.target.checked)}
          />
        )
      case 'email':
        return (
          <Input
            key={col.key}
            type="email"
            label={col.label}
            placeholder={col.placeholder}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
          />
        )
      case 'password':
        return (
          <Input
            key={col.key}
            type="password"
            label={col.label}
            placeholder={col.placeholder}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
          />
        )
      default:
        return (
          <Input
            key={col.key}
            type="text"
            label={col.label}
            placeholder={col.placeholder}
            helpText={col.helpText}
            required={isRequired}
            error={fieldProps.error}
            value={fieldProps.value}
            onChange={fieldProps.onChange}
            onBlur={fieldProps.onBlur}
          />
        )
    }
  }

  const renderFormFields = () => {
    const editableColumns = columns.filter(col => col.editable !== false && !col.hiddenInForm && !col.actions)
    const half = Math.ceil(editableColumns.length / 2)
    const leftCols = editableColumns.slice(0, half)
    const rightCols = editableColumns.slice(half)

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-5">
          {leftCols.map(renderFormField)}
        </div>
        <div className="space-y-5">
          {rightCols.map(renderFormField)}
        </div>
      </div>
    )
  }

  const handleCreateClick = () => {
    if (editMode === 'modal' && onSave) {
      setEditingRow(null)
      setShowCreateModal(true)
    } else if (onAdd) {
      onAdd()
    }
  }

  const handleEditClick = (row: TableData) => {
    if (editMode === 'modal' && onUpdate) {
      setEditingRow(row)
      setShowEditModal(true)
    }
  }

  const handleDeleteClick = (row: TableData) => {
    if (editMode === 'modal' && onDelete) {
      setDeletingRow(row)
      setShowDeleteConfirm(true)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingRow || !onDelete) return
    const id = deletingRow.id || deletingRow.Id
    if (id !== undefined && id !== null) {
      await onDelete(id)
    }
    setShowDeleteConfirm(false)
    setDeletingRow(null)
  }

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const submitted = await form.handleSubmit(e)
    if (submitted) {
      setShowCreateModal(false)
      setShowEditModal(false)
      setEditingRow(null)
    }
  }
  const modeIcon = '✏️'
  return (
    <div className="space-y-4">
      {showToolbar && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            {showHeader && (
              <>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg"><Database size={16} className="text-indigo-600 dark:text-indigo-400" /></div>
                  <h2 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">{title}</h2>
                </div>
                {description && <p className="text-[11px] text-slate-500 dark:text-slate-400 font-medium ml-9">{description}</p>}
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            {(editMode !== 'none' && (onSave || onAdd)) && (
              <Button onClick={handleCreateClick} size="sm" className="gap-2">
                <Plus size={14} /> {addButtonLabel}
              </Button>
            )}
            {onAdd && editMode === 'none' && (
              <Button onClick={onAdd} size="sm" className="gap-2">
                <Plus size={14} /> {addButtonLabel}
              </Button>
            )}
            {hasActiveFilters ? (
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => { dt.setColumnFilters({}); dt.setGroupingKeys([]); setExpandedGroups(new Set()); }}
                className="text-red-600 dark:text-red-400 border-red-200 dark:border-red-900/30 hover:bg-red-50 dark:hover:bg-red-900/20"
              >
                <X size={12} className="mr-1" /> Sıfırla
              </Button>
            ) : null}
            {onReload && <Button variant="ghost" size="sm" onClick={onReload} disabled={isLoading}><RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} /></Button>}
            {enableExcelExport && <Button variant="ghost" size="sm" onClick={exportToExcel}><Download size={16} /></Button>}
          </div>
        </div>
      )}

      <div className={`bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-100 dark:border-slate-700 flex flex-col `}>
        <div className="p-3 border-b border-slate-50 dark:border-slate-700 bg-slate-50/20 dark:bg-slate-700/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:w-64">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 dark:text-slate-500"><Search size={14} /></span>
            <input
              type="text"
              value={dt.globalSearch}
              onChange={(e) => dt.setGlobalSearch(e.target.value)}
              placeholder={globalSearchPlaceholder}
              className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 dark:text-white outline-none transition-all"
            />
          </div>
          {enablePagination && (
            <div className="flex items-center gap-3 text-[10px] text-slate-500 dark:text-slate-400 font-bold">
              <span className="tracking-widest opacity-60">GÖSTERİM:</span>
              <select
                value={dt.itemsPerPage}
                onChange={(e) => dt.setItemsPerPage(Number(e.target.value))}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-md px-2 py-0.5 outline-none cursor-pointer dark:text-white"
              >
                {[10, 20, 50, 100].map(v => <option key={v} value={v}>{v}</option>)}
              </select>
            </div>
          )}
        </div>
        <div className={`flex-1 overflow-x-auto relative ${enablePagination ? 'min-h-[538px]' : 'min-h-[638px]'}`}>
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-100/90 dark:bg-slate-700/90 border-b border-slate-200 dark:border-slate-600 transition-colors">
                {detailColumns && <th className="relative px-4 h-12 w-10"></th>}
                {columns.map((col, idx) => {
                  const numeric = isColumnNumeric(col.key)
                  const isGrouped = dt.groupingKeys.includes(col.key)
                  const isSorted = dt.sortConfig.key === col.key
                  const sortDir = dt.sortConfig.direction
                  const headerAlign = col.headerAlign || col.align || (numeric ? 'right' : 'left')
                  const isActionsColumn = !!col.actions

                  const isSortable = isActionsColumn ? false : ((col as any).sortable !== undefined ? (col as any).sortable : enableSorting)
                  const isFilterable = isActionsColumn ? false : ((col as any).filterable !== undefined ? (col as any).filterable : enableFiltering)
                  const isGroupable = isActionsColumn ? false : ((col as any).groupable !== undefined ? (col as any).groupable : enableGrouping)

                  return (
                    <th key={col.key} className={`relative px-4 h-12 items-center whitespace-nowrap overflow-visible group ${normalizeWidth(col.width)} text-${headerAlign} ${isGrouped ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : ''}`}>
                      <div className={`flex items-center gap-2 ${headerAlign === 'right' ? 'justify-end' : (headerAlign === 'center' ? 'justify-center' : 'justify-start')}`}>
                        <button
                          className={`flex items-center gap-2 text-[10px] font-extrabold text-slate-700 dark:text-slate-300 uppercase tracking-wider transition-all active:scale-95 ${numeric ? 'flex-row-reverse' : ''} ${isSortable ? 'hover:text-indigo-700 dark:hover:text-indigo-400' : 'cursor-default'} ${isGrouped ? 'text-indigo-700 dark:text-indigo-300' : 'text-slate-700 dark:text-slate-300'}`}
                          onClick={() => {
                            if (isSortable) {
                              if (dt.sortConfig.key === col.key) {
                                if (dt.sortConfig.direction === 'asc') {
                                  dt.setSortConfig({ key: col.key, direction: 'desc' })
                                } else if (dt.sortConfig.direction === 'desc') {
                                  dt.setSortConfig({ key: '', direction: null })
                                } else {
                                  dt.setSortConfig({ key: col.key, direction: 'asc' })
                                }
                              } else {
                                dt.setSortConfig({ key: col.key, direction: 'asc' })
                              }
                            }
                          }}
                          disabled={!isSortable} >
                          {col.label}
                          {isSortable && (
                            <div className="flex items-center">
                              {!isSorted || sortDir === null ? (
                                <ArrowUpDown size={12} className="text-slate-400 dark:text-slate-600 opacity-40 group-hover:opacity-100" />
                              ) : sortDir === 'asc' ? (
                                <ArrowUp size={12} className="text-indigo-600 dark:text-indigo-400 animate-scale-up" />
                              ) : (
                                <ArrowDown size={12} className="text-indigo-600 dark:text-indigo-400 animate-scale-up" />
                              )}
                            </div>
                          )}
                        </button>
                        {isGroupable && (
                          <button
                            onClick={() => handleToggleGroupColumn(col.key)}
                            className={`p-1.5 rounded-md transition-all shrink-0 cursor-pointer ${isGrouped ? 'bg-indigo-600 text-white' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700'}`}
                            title="Grupla"
                          >
                            <Layers size={10} />
                          </button>
                        )}
                        {isFilterable && (
                          <button
                            onClick={() => setActiveFilterPopup(activeFilterPopup === col.key ? null : col.key)}
                            className={`p-1.5 rounded-md transition-all shrink-0 cursor-pointer ${dt.columnFilters[col.key] ? 'bg-indigo-600 text-white' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700'}`}
                          >
                            <Filter size={10} />
                          </button>
                        )}
                      </div>
                      {isFilterable && activeFilterPopup === col.key && (
                        <FilterPopup
                          colKey={col.key}
                          isNumeric={numeric}
                          currentFilter={dt.columnFilters[col.key]}
                          onApply={(op, val) => {
                            if (!val) {
                              const newFilters = { ...dt.columnFilters }
                              delete newFilters[col.key]
                              dt.setColumnFilters(newFilters)
                            } else {
                              dt.setColumnFilters(prev => ({ ...prev, [col.key]: { operator: op, value: val } }))
                            }
                            setActiveFilterPopup(null)
                          }}
                          onClose={() => setActiveFilterPopup(null)}
                          style={{ top: '100%' }}
                          alignRight={idx > columns.length - 2}
                        />
                      )}
                    </th>
                  )
                })}
                {(editMode !== 'none' && (onUpdate || onDelete)) && (
                  <th className="relative px-4 h-12 w-[100px] text-center">
                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider">İşlemler</span>
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {isLoading ? (
                <tr><td colSpan={columns.length + (detailColumns ? 1 : 0) + ((editMode !== 'none' && (onUpdate || onDelete)) ? 1 : 0)} className="text-center p-8"><Loader2 className="animate-spin text-indigo-500 dark:text-indigo-400 mx-auto" /></td></tr>
              ) : error ? (
                <tr><td colSpan={columns.length + (detailColumns ? 1 : 0) + ((editMode !== 'none' && (onUpdate || onDelete)) ? 1 : 0)} className="text-center p-8 text-red-500 dark:text-red-400">{error}</td></tr>
              ) : (
                <>
                  {rowsToRender.map((item: any, index: number) => {
                    if (item.isGroup) {
                      return (
                        <GroupRow
                          key={item.id}
                          item={item}
                          level={0}
                          columns={columns}
                          detailColumns={detailColumns}
                          expandedGroups={expandedGroups}
                          dt={dt}
                          toggleGroup={toggleGroup}
                          isColumnNumeric={isColumnNumeric}
                          onDetailClick={handleDetailClick}
                        />
                      )
                    }
                    return (
                      <DataRow
                        key={item.id || item.Id || index}
                        item={item}
                        level={0}
                        columns={columns}
                        detailColumns={detailColumns}
                        dt={dt}
                        isColumnNumeric={isColumnNumeric}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                        onDetailClick={handleDetailClick}
                        editMode={editMode}
                      />
                    )
                  })}
                  {enablePagination && dt.displayData.length < dt.itemsPerPage && Array.from({ length: dt.itemsPerPage - dt.displayData.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                      <td colSpan={columns.length + (detailColumns ? 1 : 0) + ((editMode !== 'none' && (onUpdate || onDelete)) ? 1 : 0)} className="px-4 py-3 text-[12px]">&nbsp;</td>
                    </tr>
                  ))}
                </>
              )}
            </tbody>
            {aggregates && (
              <tfoot className="bg-slate-50 dark:bg-slate-800 border-t-2 border-slate-200 dark:border-slate-700 font-bold text-slate-700 dark:text-slate-300 text-xs sticky bottom-0 z-10 shadow-sm">
                <tr>
                  {detailColumns && <td></td>}
                  {columns.map((col, idx) => (
                    <td key={col.key} className={`px-4 py-3 ${normalizeWidth(col.width)} ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')} ${col.className || ''}`}>
                      {col.aggregate ? (
                        <div className="flex flex-col">
                          <span className="text-[9px] text-slate-400 dark:text-slate-500 uppercase tracking-wider font-normal">{col.aggregate === 'sum' ? 'TOPLAM' : col.aggregate === 'avg' ? 'ORT' : col.aggregate}</span>
                          <span className="text-indigo-600 dark:text-indigo-400">
                            {isColumnNumeric(col.key)
                              ? Number(aggregates[col.key]).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                              : aggregates[col.key]}
                          </span>
                        </div>
                      ) : (idx === 0 && !detailColumns ? 'GENEL TOPLAM' : '')}
                    </td>
                  ))}
                  {(editMode !== 'none' && (onUpdate || onDelete)) && <td></td>}
                </tr>
              </tfoot>
            )}
          </table>
        </div>

        {enablePagination && dt.totalItems > 0 && !isLoading && (
          <div className="p-3 bg-slate-50/30 dark:bg-slate-700/30 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between gap-4">
            <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest pl-2">
              <span className="text-slate-800 dark:text-white">{dt.indexOfFirstItem + 1}-{Math.min(dt.indexOfLastItem, dt.totalItems)}</span> / {dt.totalItems} KAYIT
            </div>

            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => dt.setCurrentPage(1)} disabled={dt.currentPage === 1}><ChevronsLeft size={16} /></Button>
              <Button variant="ghost" size="sm" onClick={() => dt.setCurrentPage(p => Math.max(1, p - 1))} disabled={dt.currentPage === 1}><ChevronLeft size={16} /></Button>
              <div className="flex items-center gap-1 px-1">{Array.from({ length: dt.totalPages }, (_, i) => i + 1).slice(Math.max(0, dt.currentPage - 2), dt.currentPage + 1).map(n => (<Button key={n} variant={dt.currentPage === n ? 'default' : 'ghost'} size="sm" className="w-7 h-7 p-0" onClick={() => dt.setCurrentPage(n)}>{n}</Button>))}</div>
              <Button variant="ghost" size="sm" onClick={() => dt.setCurrentPage(p => Math.min(dt.totalPages, p + 1))} disabled={dt.currentPage === dt.totalPages}><ChevronRight size={16} /></Button>
              <Button variant="ghost" size="sm" onClick={() => dt.setCurrentPage(dt.totalPages)} disabled={dt.currentPage === dt.totalPages}><ChevronsRight size={16} /></Button>
            </div>
          </div>
        )}
      </div>

      <FormModal
        open={showCreateModal}
        onClose={() => { setShowCreateModal(false); setEditingRow(null); }}
        title={modalConfig?.createTitle || 'Yeni Kayıt Oluştur'}
        submitLabel="Oluştur"
        mode="create"
        width={modalConfig?.width || 'lg'}
        onSubmit={handleFormSubmit}
      >
        {renderFormFields()}
      </FormModal>

      <FormModal
        open={showEditModal}
        onClose={() => { setShowEditModal(false); setEditingRow(null); }}
        title={modalConfig?.editTitle || 'Kaydı Düzenle'}
        submitLabel="Güncelle"
        mode="edit"
        width={modalConfig?.width || 'lg'}
        onSubmit={handleFormSubmit}
      >
        {renderFormFields()}
      </FormModal>

      <ConfirmModal
        open={showDeleteConfirm}
        onClose={() => { setShowDeleteConfirm(false); setDeletingRow(null); }}
        onConfirm={handleConfirmDelete}
        title="Kaydı Sil"
        message={deletingRow ? `"${deletingRow[columns.find(c => !c.hiddenInForm && !c.actions)?.key || 'id'] || deletingRow.id || deletingRow.Id}" kaydını silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.` : 'Bu kaydı silmek istediğinizden emin misiniz? Bu işlem geri alınamaz.'}
        confirmLabel="Evet, Sil"
        cancelLabel="İptal"
        variant="danger"
      />

      {isDetailVisible && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center p-4 pt-10 bg-slate-900/40 backdrop-blur-sm transition-all" onClick={() => setIsDetailVisible(false)}>
          <div className="bg-white dark:bg-slate-800 rounded-3xl max-w-[95vw] shadow-2xl overflow-hidden animate-scale-up relative border border-white/20 dark:border-slate-700 w-fit" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className='p-2 rounded-xl shrink-0'>
                  <span className="text-2xl" aria-hidden="true">{modeIcon}</span>
                </div>
                <div className="min-w-0">
                  <h3 className="text-xl font-semibold text-slate-900 dark:text-white truncate mt-4">{title ? `${title} Detayı` : 'Kayıt Detayı'}</h3>
                  {detailKey && selectedRow && (
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {getCellValue(selectedRow, detailKey)}
                    </p>
                  )}
                </div>
              </div>
              {/* <button onClick={() => setIsDetailVisible(false)} className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300 shrink-0 cursor-pointer" aria-label="Kapat">
                <X size={18} />
              </button> */}
            </div>

            <div className="p-0 overflow-hidden flex flex-col">
              {isDetailLoading ? (
                <div className="p-12 flex flex-col items-center justify-center">
                  <Loader2 className="animate-spin text-indigo-500 dark:text-indigo-400 mb-4" size={32} />
                  <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">Yükleniyor...</p>
                </div>
              ) : (
                <div className="max-h-[380px] overflow-auto">
                    <table className="w-fit text-left border-collapse">
                    <thead className="bg-slate-50 dark:bg-slate-700 sticky top-0 z-10 shadow-sm">
                      <tr>
                        {detailColumns?.map((col) => (
                          <th key={col.key} className={`p-4 text-[10px] font-black text-slate-400 dark:text-slate-300 uppercase tracking-widest cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-600 group whitespace-nowrap overflow-hidden text-ellipsis ${normalizeWidth(col.width)} ${col.align === 'right' ? 'text-right' : 'text-left'}`} onClick={() => requestDetailSort(col.key)}>
                            <div className={`flex items-center gap-1 ${col.align === 'right' ? 'justify-end' : 'justify-start'}`}>
                              {col.label}
                              {detailSortConfig.key === col.key ? (
                                detailSortConfig.direction === 'asc' ? <ArrowUp size={12} className="text-indigo-600 dark:text-indigo-400" /> : <ArrowDown size={12} className="text-indigo-600 dark:text-indigo-400" />
                              ) : (
                                <ArrowUpDown size={12} className="opacity-30 group-hover:opacity-100" />
                              )}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
                      {sortedDetailData.map((item, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition-colors">
                          {detailColumns?.map(col => (
                            <td key={col.key} className={`px-4 py-3 text-xs font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap overflow-hidden text-ellipsis ${normalizeWidth(col.width)} ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
                              {col.render ? col.render(item) : formatValue(getCellValue(item, col.key), col.format)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="p-6 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-700">
              <button onClick={() => setIsDetailVisible(false)} className="w-full py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 font-bold rounded-xl hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors text-xs uppercase tracking-wider">
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable