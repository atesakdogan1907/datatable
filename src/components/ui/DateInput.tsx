import React from 'react'
import { cn } from '../../lib/utils'
import { Calendar } from 'lucide-react'

export interface DateInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  label?: string
  error?: string
  helpText?: string
  required?: boolean
  value?: string | Date | null
  onChange?: (value: string | Date | null) => void
}

function formatDateForInput(date: Date | string | null | undefined): string {
  if (!date) return ''
  const d = date instanceof Date ? date : new Date(date)
  if (isNaN(d.getTime())) return ''
  return d.toISOString().split('T')[0]
}

export const DateInput = React.memo(({ 
  className, 
  label, 
  error, 
  helpText, 
  required = false,
  value,
  onChange,
  id,
  ...props 
}: DateInputProps) => {
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
  const formattedValue = formatDateForInput(value)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    onChange?.(val ? new Date(val + 'T00:00:00') : null)
  }

  return (
    <div className="w-full">
      {label && (
        <label 
          htmlFor={inputId} 
          className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5"
        >
          {label} {required && <span className="text-red-500" aria-hidden="true">*</span>}
        </label>
      )}
      <div className="relative">
        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-5 h-5 pointer-events-none" aria-hidden="true" />
        <input
          type="date"
          id={inputId}
          value={formattedValue}
          onChange={handleChange}
          className={cn(
            'w-full pl-10 pr-3 py-2 bg-white dark:bg-slate-900 border rounded-lg text-sm text-slate-900 dark:text-white',
            'focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            'transition-colors duration-150',
            error 
              ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' 
              : 'border-slate-300 dark:border-slate-600 hover:border-slate-400 dark:hover:border-slate-500',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helpText ? `${inputId}-help` : undefined}
          {...props}
        />
      </div>
      {error && (
        <p id={`${inputId}-error`} className="mt-1.5 text-sm text-red-500" role="alert">
          {error}
        </p>
      )}
      {helpText && !error && (
        <p id={`${inputId}-help`} className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
          {helpText}
        </p>
      )}
    </div>
  )
})

DateInput.displayName = 'DateInput'