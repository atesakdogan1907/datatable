import React, { useEffect, useRef } from 'react'
import { X } from 'lucide-react'
import { cn } from '../lib/utils'
import { Button } from './ui/Button'

export type FormModalMode = 'create' | 'edit'

export interface FormModalProps {
  open: boolean
  onClose: () => void
  title: string
  submitLabel?: string
  children: React.ReactNode
  mode?: FormModalMode
  width?: 'sm' | 'md' | 'lg' | 'xl'
  onSubmit?: (e: React.FormEvent<HTMLFormElement>) => void
}

const widthClasses = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
}

export function FormModal({ 
  open, 
  onClose, 
  title, 
  submitLabel = 'Kaydet', 
  children, 
  mode = 'create',
  width = 'lg',
  onSubmit,
}: FormModalProps) {
  const modalRef = useRef<HTMLDivElement>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)

  const trapFocus = (e: KeyboardEvent) => {
    const focusableElements = modalRef.current?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    )
    if (!focusableElements?.length) return
    
    const firstElement = focusableElements[0]
    const lastElement = focusableElements[focusableElements.length - 1]
    
    if (e.shiftKey && document.activeElement === firstElement) {
      e.preventDefault()
      lastElement.focus()
    } else if (!e.shiftKey && document.activeElement === lastElement) {
      e.preventDefault()
      firstElement.focus()
    }
  }

  useEffect(() => {
    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement
      modalRef.current?.focus()
      document.body.style.overflow = 'hidden'
      
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') onClose()
        if (e.key === 'Tab') trapFocus(e)
      }
      
      document.addEventListener('keydown', handleKeyDown)
      return () => {
        document.removeEventListener('keydown', handleKeyDown)
        document.body.style.overflow = ''
        previousActiveElement.current?.focus()
      }
    }
  }, [open, onClose])

  if (!open) return null

  const modeStyles = mode === 'create' 
    ? 'border-emerald-200 bg-emerald-50/30 dark:border-emerald-800 dark:bg-emerald-900/20' 
    : 'border-amber-200 bg-amber-50/30 dark:border-amber-800 dark:bg-amber-900/20'
  const modeIconBg = mode === 'create' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400'
  const modeIcon = mode === 'create' ? '➕' : '✏️'

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          'relative w-full bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl animate-slide-up',
          widthClasses[width],
          modeStyles
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <div className={cn('p-2 rounded-xl shrink-0', modeIconBg)}>
              <span className="text-2xl" aria-hidden="true">{modeIcon}</span>
            </div>
            <div className="min-w-0">
              <h3 id="modal-title" className="text-xl font-semibold text-slate-900 dark:text-white truncate">{title}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                {mode === 'create' ? 'Yeni kayıt oluşturun' : 'Mevcut kaydı düzenleyin'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300 shrink-0 cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form id="modal-form" onSubmit={onSubmit} className="space-y-5">
          <div className="border-t border-slate-100 dark:border-slate-700 pt-6">
            {children}
          </div>

          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-slate-700 pt-4">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              İptal
            </Button>
            <Button type="submit" form="modal-form" size="sm" className="min-w-[100px]">
              {submitLabel}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}