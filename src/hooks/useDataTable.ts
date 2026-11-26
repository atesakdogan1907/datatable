import { useState, useMemo, useEffect } from 'react'
import { type TableData, type ColumnFilter } from '../types/table'
import { getCellValue } from '../utils/DataHelpers'

interface SortConfig {
  key: string
  direction: 'asc' | 'desc' | null
}

function groupItemsRecursive(items: TableData[], keys: string[], level = 0, getCellValueFn: typeof getCellValue): any[] {
  if (level >= keys.length) {
    return items.map(item => ({ ...item, isGroup: false, id: `item-${JSON.stringify(item)}` }))
  }

  const currentKey = keys[level]
  const groupedMap = new Map<any, TableData[]>()

  items.forEach(item => {
    const value = getCellValueFn(item, currentKey)
    if (!groupedMap.has(value)) {
      groupedMap.set(value, [])
    }
    groupedMap.get(value)?.push(item)
  })

  const groups = Array.from(groupedMap.entries()).map(([value, children]) => ({
    groupKey: currentKey,
    groupValue: value,
    level: level,
    children: groupItemsRecursive(children, keys, level + 1, getCellValueFn),
    isGroup: true,
    id: `${currentKey}-${value}-${level}`,
  }))

  return groups.sort((a, b) => {
    const aVal = String(a.groupValue ?? '').toLowerCase()
    const bVal = String(b.groupValue ?? '').toLowerCase()
    if (aVal < bVal) return -1
    if (aVal > bVal) return 1
    return 0
  })
}

export const useDataTable = (initialData: TableData[], initialGroupingKeys: string[] = []) => {
  const [globalSearch, setGlobalSearch] = useState<string>('')
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: '', direction: null })
  const [columnFilters, setColumnFilters] = useState<Record<string, ColumnFilter>>({})
  const [itemsPerPage, setItemsPerPage] = useState<number>(10)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [groupingKeys, setGroupingKeys] = useState<string[]>(initialGroupingKeys)

  const filteredData = useMemo(() => {
    let filtered = initialData

    if (globalSearch) {
      const searchLower = globalSearch.toLowerCase()
      filtered = filtered.filter(row =>
        Object.keys(row).some(rowKey => {
          const value = getCellValue(row, rowKey)
          return String(value ?? '').toLowerCase().includes(searchLower)
        })
      )
    }

    Object.entries(columnFilters).forEach(([key, filter]) => {
      if (filter.value === null || filter.value === '') return

      const filterValue = String(filter.value).toLowerCase()
      filtered = filtered.filter(row => {
        const rowValue = String(getCellValue(row, key) ?? '').toLowerCase()
        const numericRowValue = Number(getCellValue(row, key))
        const numericFilterValue = Number(filter.value)

        switch (filter.operator) {
          case 'equals':
            return rowValue === filterValue
          case 'not_equals':
            return rowValue !== filterValue
          case 'gt':
            return !isNaN(numericRowValue) && !isNaN(numericFilterValue) && numericRowValue > numericFilterValue
          case 'lt':
            return !isNaN(numericRowValue) && !isNaN(numericFilterValue) && numericRowValue < numericFilterValue
          case 'gte':
            return !isNaN(numericRowValue) && !isNaN(numericFilterValue) && numericRowValue >= numericFilterValue
          case 'lte':
            return !isNaN(numericRowValue) && !isNaN(numericFilterValue) && numericRowValue <= numericFilterValue
          case 'contains':
            return rowValue.includes(filterValue)
          case 'starts_with':
            return rowValue.startsWith(filterValue)
          case 'ends_with':
            return rowValue.endsWith(filterValue)
          default:
            return true
        }
      })
    })

    return filtered
  }, [initialData, globalSearch, columnFilters])

  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return filteredData
    }

    return [...filteredData].sort((a, b) => {
      const aValue = getCellValue(a, sortConfig.key)
      const bValue = getCellValue(b, sortConfig.key)

      if (aValue === null || aValue === undefined) return sortConfig.direction === 'asc' ? 1 : -1
      if (bValue === null || bValue === undefined) return sortConfig.direction === 'asc' ? -1 : 1

      const aNum = Number(aValue)
      const bNum = Number(bValue)
      if (!isNaN(aNum) && !isNaN(bNum) && typeof aValue !== 'string' && typeof bValue !== 'string') {
        return sortConfig.direction === 'asc' ? aNum - bNum : bNum - aNum
      }

      const aStr = String(aValue).toLowerCase()
      const bStr = String(bValue).toLowerCase()
      if (aStr < bStr) return sortConfig.direction === 'asc' ? -1 : 1
      if (aStr > bStr) return sortConfig.direction === 'asc' ? 1 : -1
      return 0
    })
  }, [filteredData, sortConfig])

  const groupedOrSortedData = useMemo(() => {
    if (groupingKeys.length === 0) {
      return sortedData
    }
    return groupItemsRecursive(sortedData, groupingKeys, 0, getCellValue)
  }, [sortedData, groupingKeys])

  const totalItems = groupedOrSortedData.length
  const totalPages = Math.ceil(totalItems / itemsPerPage)

  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = groupedOrSortedData.slice(indexOfFirstItem, indexOfLastItem)

  useEffect(() => {
    setCurrentPage(prev => {
      if (totalPages > 0 && prev > totalPages) {
        return totalPages
      }
      if (prev === 0 && totalPages > 0) {
        return 1
      }
      return prev
    })
  }, [totalPages])

  return {
    globalSearch,
    setGlobalSearch,
    sortConfig,
    setSortConfig,
    columnFilters,
    setColumnFilters,
    itemsPerPage,
    setItemsPerPage,
    currentPage,
    setCurrentPage,

    filteredData,
    sortedData,

    groupedOrSortedData,

    displayData: currentItems,
    totalItems,
    indexOfFirstItem,
    indexOfLastItem,
    totalPages,

    groupingKeys,
    setGroupingKeys,
  }
}