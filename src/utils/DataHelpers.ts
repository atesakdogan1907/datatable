import type { TableData } from '../types/table'

export const getCellValue = (row: TableData, key: string): any => {
  if (!row) return null

  if (row[key] !== undefined && row[key] !== null) {
    return typeof row[key] === 'string' ? row[key].trim() : row[key]
  }

  const foundKey = Object.keys(row).find(k => k.toLowerCase() === key.toLowerCase())

  if (foundKey !== undefined) {
    const value = row[foundKey]
    return typeof value === 'string' ? value.trim() : value
  }

  return null
}

export const formatValue = (value: any, format?: 'number' | 'currency' | 'date'): string => {
  if (value === null || value === undefined || value === '') return '-'

  if (format === 'number') {
    const num = typeof value === 'number' ? value : parseFloat(String(value).replace(/\./g, '').replace(',', '.'))
    return isNaN(num) ? String(value) : num.toLocaleString('tr-TR')
  }

  if (format === 'currency') {
    const num = typeof value === 'number' ? value : parseFloat(String(value).replace(/\./g, '').replace(',', '.'))
    return isNaN(num) ? String(value) : num.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  if (format === 'date') {
    const date = new Date(value)
    return isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('tr-TR')
  }

  return String(value)
}