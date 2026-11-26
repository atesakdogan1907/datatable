import React, { useState, useMemo } from 'react'
import type { TableColumn, TableData } from '../types/table'
import { useDataTable } from '../hooks/useDataTable'
import FilterPopup from './FilterPopup'
import { getCellValue } from '../utils/DataHelpers'
import * as XLSX from 'xlsx'
import {
  Search, Loader2,
  ArrowUpDown, Filter, ChevronDown, Layers, ArrowUp, ArrowDown,
  Download, Database, RefreshCw, Eye, Plus,
  ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight
} from 'lucide-react'

interface GroupRowProps {
  item: any
  level: number
  columns: TableColumn[]
  detailColumns?: TableColumn[]
  expandedGroups: Set<string>
  dt: ReturnType<typeof useDataTable>
  toggleGroup: (id: string) => void
  isColumnNumeric: (key: string) => boolean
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
          : <DataRow key={child.id || child.Id} item={child} level={level + 1} columns={columns} detailColumns={detailColumns} dt={dt} isColumnNumeric={isColumnNumeric} />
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
}

const DataRow: React.FC<DataRowProps> = ({ item, level, columns, detailColumns, dt, isColumnNumeric }) => {
  let calculatedPaddingLeft = 16
  if (level > 0) {
    calculatedPaddingLeft += level * 20
  }

  return (
    <tr key={item.id || item.Id} className="hover:bg-indigo-50/30 dark:hover:bg-slate-700/30 transition-colors group text-slate-600 dark:text-slate-300">
      {detailColumns && (
        <td className="px-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis w-10">
          <button onClick={(e) => { e.stopPropagation(); }} className="p-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-600 hover:text-white transition-all shadow-sm hover:shadow-indigo-200 dark:hover:shadow-none">
            <Eye size={12} />
          </button>
        </td>
      )}
      {columns.map(col => {
        const cellVal = getCellValue(item, col.key)
        const numericCol = isColumnNumeric(col.key)

        return (
          <td key={col.key} className={`pr-4 py-3 whitespace-nowrap overflow-hidden text-ellipsis ${col.width || 'w-auto'} ${col.align ? `text-${col.align}` : (numericCol ? 'text-right' : 'text-left')}`} style={{ paddingLeft: `${calculatedPaddingLeft}px` }}>
            <span className={`text-[12px] font-medium ${dt.columnFilters[col.key] ? 'text-indigo-700 dark:text-indigo-300 font-bold' : ''} ${col.className || ''}`}>
              {col.actions ? col.actions(item) : (col.render ? col.render(item, level) : (cellVal === null || cellVal === undefined || cellVal === '' ? '-' : String(cellVal)))}
            </span>
          </td>
        )
      })}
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
}) => {
  const [activeFilterPopup, setActiveFilterPopup] = useState<string | null>(null)
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set())

  const dt = useDataTable(data, initialGroupingKeys)

  const isNumeric = (val: any) => val !== null && val !== undefined && val !== '' && !isNaN(parseFloat(String(val).replace(',', '.'))) && isFinite(Number(String(val).replace(',', '.')))

  const isColumnNumeric = (key: string) => {
    const col = columns.find(c => c.key === key)
    if (col?.align === 'right') return true
    if (!data || data.length === 0) return false
    const sample = data.slice(0, 10)
    return sample.some(row => isNumeric(getCellValue(row, key)))
  }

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
  const showToolbar = showHeader || enableExcelExport || onReload || hasActiveFilters

  const rowsToRender = enablePagination ? dt.displayData : (dt.groupedOrSortedData || [])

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
            {onAdd && (
              <button onClick={onAdd} className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium flex items-center gap-2 transition-colors shadow-sm shadow-indigo-200 dark:shadow-none">
                <Plus size={14} /> {addButtonLabel}
              </button>
            )}
            {hasActiveFilters ? (
              <button onClick={() => { dt.setColumnFilters({}); dt.setGroupingKeys([]); setExpandedGroups(new Set()); }} className="px-2.5 py-1.5 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-[10px] font-bold rounded-lg border border-red-100 dark:border-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors">SIFIRLA</button>
            ) : null}
            {onReload && <button onClick={onReload} className="p-2 text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all"><RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} /></button>}
            {enableExcelExport && <button onClick={exportToExcel} title="Excel'e Aktar" className="p-2 bg-emerald-600 hover:bg-emerald-700 dark:bg-slate-800 dark:hover:bg-slate-800 border border-emerald-700 dark:border-slate-700 rounded-lg text-white dark:text-slate-500 dark:hover:text-emerald-400 shadow-md shadow-emerald-200 dark:shadow-none transition-all active:scale-[0.98]"><Download size={16} /></button>}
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
                    <th key={col.key} className={`relative px-4 h-12 items-center whitespace-nowrap overflow-visible group ${col.width || 'w-auto'} text-${headerAlign} ${isGrouped ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300' : ''}`}>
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
                            className={`p-1.5 rounded-md transition-all shrink-0 ${isGrouped ? 'bg-indigo-600 text-white' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700'}`}
                            title="Grupla"
                          >
                            <Layers size={10} />
                          </button>
                        )}
                        {isFilterable && (
                          <button
                            onClick={() => setActiveFilterPopup(activeFilterPopup === col.key ? null : col.key)}
                            className={`p-1.5 rounded-md transition-all shrink-0 ${dt.columnFilters[col.key] ? 'bg-indigo-600 text-white' : 'text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-700'}`}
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
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-700">
              {isLoading ? (
                <tr><td colSpan={columns.length + (detailColumns ? 1 : 0)} className="text-center p-8"><Loader2 className="animate-spin text-indigo-500 dark:text-indigo-400 mx-auto" /></td></tr>
              ) : error ? (
                <tr><td colSpan={columns.length + (detailColumns ? 1 : 0)} className="text-center p-8 text-red-500 dark:text-red-400">{error}</td></tr>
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
                      />
                    )
                  })}
                  {enablePagination && dt.displayData.length < dt.itemsPerPage && Array.from({ length: dt.itemsPerPage - dt.displayData.length }).map((_, idx) => (
                    <tr key={`empty-${idx}`}>
                      <td colSpan={columns.length + (detailColumns ? 1 : 0)} className="px-4 py-3 text-[12px]">&nbsp;</td>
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
                    <td key={col.key} className={`px-4 py-3 ${col.align === 'right' ? 'text-right' : (col.align === 'center' ? 'text-center' : 'text-left')} ${col.className || ''}`}>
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
              <button onClick={() => dt.setCurrentPage(1)} disabled={dt.currentPage === 1} className="p-1.5 disabled:opacity-20 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"><ChevronsLeft size={16} /></button>
              <button onClick={() => dt.setCurrentPage(p => Math.max(1, p - 1))} disabled={dt.currentPage === 1} className="p-1.5 disabled:opacity-20 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"><ChevronLeft size={16} /></button>
              <div className="flex items-center gap-1 px-1">{Array.from({ length: dt.totalPages }, (_, i) => i + 1).slice(Math.max(0, dt.currentPage - 2), dt.currentPage + 1).map(n => (<button key={n} onClick={() => dt.setCurrentPage(n)} className={`w-7 h-7 rounded-lg text-[10px] font-bold ${dt.currentPage === n ? 'bg-indigo-600 dark:bg-slate-700 text-white shadow-md dark:shadow-none' : 'text-slate-500 dark:text-slate-400 hover:bg-white dark:hover:bg-slate-800 border border-transparent'}`}>{n}</button>))}</div>
              <button onClick={() => dt.setCurrentPage(p => Math.min(dt.totalPages, p + 1))} disabled={dt.currentPage === dt.totalPages} className="p-1.5 disabled:opacity-20 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"><ChevronRight size={16} /></button>
              <button onClick={() => dt.setCurrentPage(dt.totalPages)} disabled={dt.currentPage === dt.totalPages} className="p-1.5 disabled:opacity-20 text-slate-400 dark:text-slate-500 hover:text-indigo-600 dark:hover:text-indigo-400"><ChevronsRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

    </div>
  )
}

export default DataTable