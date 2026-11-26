import { useEffect, useRef } from 'react'
import { AlertTriangle, X } from 'lucide-react'
import { cn } from '../lib/utils'
import { Button } from './ui/Button'

export interface ConfirmModalProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title?: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: 'danger' | 'warning' | 'info'
  loading?: boolean
}

const variantStyles = {
  danger: 'border-red-200 bg-red-50/30 dark:border-red-800 dark:bg-red-900/20',
  warning: 'border-amber-200 bg-amber-50/30 dark:border-amber-800 dark:bg-amber-900/20',
  info: 'border-primary-200 bg-primary-50/30 dark:border-primary-800 dark:bg-primary-900/20',
}

const variantIconBg = {
  danger: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400',
  warning: 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400',
  info: 'bg-primary-100 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400',
}

const variantConfirmBtn = {
  danger: 'bg-red-600 hover:bg-red-700',
  warning: 'bg-amber-600 hover:bg-amber-700',
  info: 'bg-primary-600 hover:bg-primary-700',
}

const variantToButtonVariant = {
  danger: 'destructive' as const,
  warning: 'default' as const,
  info: 'default' as const,
}

export function ConfirmModal({ 
  open, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmLabel = 'Evet, Sil',
  cancelLabel = 'İptal',
  variant = 'danger',
  loading = false,
}: ConfirmModalProps) {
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

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-fade-in p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        className={cn(
          'relative w-full max-w-md bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-2xl animate-slide-up',
          variantStyles[variant]
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3 mb-4">
          <div className={cn('p-2 rounded-xl shrink-0 mt-0.5', variantIconBg[variant])}>
            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="flex-1">
            {title && (
              <h3 id="confirm-modal-title" className="text-lg font-semibold text-slate-900 dark:text-white">
                {title}
              </h3>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{message}</p>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors focus:outline-none focus:ring-2 focus:ring-slate-300 shrink-0 disabled:opacity-50 cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button 
            type="button" 
            variant="outline" 
            size="sm" 
            onClick={onClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button 
            type="button" 
            variant={variantToButtonVariant[variant]} 
            size="sm" 
            onClick={onConfirm}
            loading={loading}
            className={cn(variantConfirmBtn[variant])}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}