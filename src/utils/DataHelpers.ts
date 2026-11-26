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