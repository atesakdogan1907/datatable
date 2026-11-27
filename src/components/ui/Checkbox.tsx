import React from 'react'
import { cn } from '../../lib/utils'
import { Check } from 'lucide-react'

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: string
  error?: string
  helpText?: string
}

export const Checkbox = React.memo(({ 
  className, 
  label, 
  error, 
  helpText,
  id,
  checked,
  onChange,
  ...props 
}: CheckboxProps) => {
  const checkboxId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className="w-full">
      <div className="flex items-start gap-3">
        <div className="relative flex items-center justify-center mt-0.5 shrink-0">
          <input
            type="checkbox"
            id={checkboxId}
            checked={checked}
            onChange={onChange}
            className={cn(
              'peer h-5 w-5 cursor-pointer appearance-none rounded border-slate-300 dark:border-slate-600',
              'bg-white dark:bg-slate-800',
              'checked:bg-blue-600 checked:border-blue-600',
              'focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:ring-offset-2 dark:focus:ring-offset-slate-900',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              'transition-colors duration-150',
              className
            )}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={error ? `${checkboxId}-error` : helpText ? `${checkboxId}-help` : undefined}
            {...props}
          />
          <Check className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 pointer-events-none" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          {label && (
            <label htmlFor={checkboxId} className="text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
              {label}
            </label>
          )}
          {helpText && !error && (
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{helpText}</p>
          )}
          {error && (
            <p id={`${checkboxId}-error`} className="mt-0.5 text-sm text-red-500" role="alert">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
})

Checkbox.displayName = 'Checkbox'