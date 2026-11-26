import React, { useState } from 'react'
import { Filter, X, Check } from 'lucide-react'
import { type FilterOperator, type ColumnFilter } from '../types/table'

interface FilterPopupProps {
  colKey: string
  isNumeric: boolean
  currentFilter?: ColumnFilter
  onApply: (operator: FilterOperator, value: string) => void
  onClose: () => void
  style: React.CSSProperties
  alignRight?: boolean
  id?: string
}

const FilterPopup: React.FC<FilterPopupProps> = ({
  isNumeric,
  currentFilter,
  onApply,
  onClose,
  style,
  alignRight,
  id,
}) => {
  const [localOp, setLocalOp] = useState<FilterOperator>(
    currentFilter?.operator || (isNumeric ? 'equals' : 'contains')
  )
  const [localVal, setLocalVal] = useState(currentFilter?.value || '')

  return (
    <div
      id={id}
      className={`w-[232px] bg-white dark:bg-slate-800 rounded-xl shadow-[0_15px_50px_rgba(0,0,0,0.18)] border border-slate-200 dark:border-slate-700 z-[100] overflow-hidden animate-fade-in-down absolute ${alignRight ? 'origin-top-right right-0' : 'origin-top-left left-0'}`}
      style={style}
    >
      <div className="bg-slate-50 dark:bg-slate-900 px-4 py-3 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
        <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1.5">
          <Filter size={12} className="text-indigo-500 dark:text-indigo-400" /> Sütun Filtresi
        </span>
        <button
          onClick={onClose}
          className="text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300 transition-colors p-1 hover:bg-slate-200/50 dark:hover:bg-slate-700 rounded-md cursor-pointer"
        >
          <X size={14} />
        </button>
      </div>

      <div className="p-4 space-y-4">
        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-tighter ml-1">
            KURAL SEÇİN
          </label>
          <select
            value={localOp}
            onChange={(e) => setLocalOp(e.target.value as FilterOperator)}
            className="w-full text-[11px] font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-2.5 outline-none cursor-pointer focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
          >
            {isNumeric
              ? [
                  { label: 'Eşittir (=)', val: 'equals' },
                  { label: 'Eşit Değil (!=)', val: 'not_equals' },
                  { label: 'Büyüktür (>)', val: 'gt' },
                  { label: 'Küçüktür (<)', val: 'lt' },
                  { label: 'Büyük Eşit (>=)', val: 'gte' },
                  { label: 'Küçük Eşit (<=)', val: 'lte' },
                ].map((o) => (
                  <option key={o.val} value={o.val}>
                    {o.label}
                  </option>
                ))
              : [
                  { label: 'İçerir', val: 'contains' },
                  { label: 'Eşittir', val: 'equals' },
                  { label: 'İle Başlar', val: 'starts_with' },
                  { label: 'İle Biter', val: 'ends_with' },
                ].map((o) => (
                  <option key={o.val} value={o.val}>
                    {o.label}
                  </option>
                ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-tighter ml-1">
            DEĞER GİRİN
          </label>
          <input
            type={isNumeric ? 'number' : 'text'}
            value={localVal}
            onChange={(e) => setLocalVal(e.target.value)}
            placeholder="Aranacak ifade..."
            className="w-full text-xs font-medium p-2.5 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 placeholder:text-slate-300 dark:placeholder:text-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white transition-all"
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && onApply(localOp, localVal.toString())}
          />
        </div>

        <div className="flex gap-2 pt-2 border-t border-slate-50 dark:border-slate-700">
          <button
            onClick={() => {
              setLocalVal('')
              onApply(localOp, '')
            }}
            className="flex-1 py-2 text-[10px] font-bold text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-all cursor-pointer"
          >
            TEMİZLE
          </button>
          <button
            onClick={() => onApply(localOp, localVal.toString())}
            className="flex-1 py-2 text-[10px] font-bold bg-indigo-600 hover:bg-indigo-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-md shadow-indigo-100 dark:shadow-none cursor-pointer"
          >
            <Check size={12} /> UYGULA
          </button>
        </div>
      </div>
    </div>
  )
}

export default FilterPopup