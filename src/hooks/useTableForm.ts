import { useState, useCallback, useMemo } from 'react'
import type { TableData } from '../types/table'

export interface FormFieldConfig {
  key: string
  required?: boolean
  validation?: (value: any, allValues: Record<string, any>) => string | undefined
}

export interface UseTableFormOptions {
  initialValues?: TableData
  fields: FormFieldConfig[]
  onSubmit: (values: TableData) => Promise<void>
  validateOnChange?: boolean
  validateOnBlur?: boolean
}

export interface UseTableFormReturn {
  values: TableData
  errors: Record<string, string>
  touched: Record<string, boolean>
  dirty: boolean
  isSubmitting: boolean
  submitCount: number
  handleChange: (key: string, value: any) => void
  handleBlur: (key: string) => void
  handleSubmit: (e?: React.FormEvent<HTMLFormElement>) => Promise<void>
  setValues: (values: TableData) => void
  setFieldValue: (key: string, value: any) => void
  setFieldError: (key: string, error: string | undefined) => void
  resetForm: (newValues?: TableData) => void
  validateField: (key: string) => string | undefined
  validateAll: () => boolean
  getFieldProps: (key: string) => {
    value: any
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> | any) => void
    onBlur: () => void
    error: string | undefined
    'aria-invalid': boolean
  }
}

export function useTableForm({
  initialValues = {},
  fields,
  onSubmit,
  validateOnChange = true,
  validateOnBlur = true,
}: UseTableFormOptions): UseTableFormReturn {
  const [values, setValuesState] = useState<TableData>(initialValues)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitCount, setSubmitCount] = useState(0)

  const dirty = useMemo(() => {
    return JSON.stringify(values) !== JSON.stringify(initialValues)
  }, [values, initialValues])

  const validateField = useCallback((key: string): string | undefined => {
    const field = fields.find(f => f.key === key)
    if (!field) return undefined
    
    const value = values[key]
    
    if (field.required && (value === undefined || value === null || value === '')) {
      return 'Bu alan zorunludur'
    }
    
    if (field.validation) {
      return field.validation(value, values)
    }
    
    return undefined
  }, [fields, values])

  const validateAll = useCallback((): boolean => {
    const newErrors: Record<string, string> = {}
    let isValid = true
    
    fields.forEach(field => {
      const error = validateField(field.key)
      if (error) {
        newErrors[field.key] = error
        isValid = false
      }
    })
    
    setErrors(newErrors)
    return isValid
  }, [fields, validateField])

  const handleChange = useCallback((key: string, value: any) => {
    setValuesState(prev => ({ ...prev, [key]: value }))
    
    if (validateOnChange) {
      const error = validateField(key)
      setErrors(prev => ({ ...prev, [key]: error || '' }))
    }
  }, [validateOnChange, validateField])

  const handleBlur = useCallback((key: string) => {
    setTouched(prev => ({ ...prev, [key]: true }))
    
    if (validateOnBlur) {
      const error = validateField(key)
      setErrors(prev => ({ ...prev, [key]: error || '' }))
    }
  }, [validateOnBlur, validateField])

  const handleSubmit = useCallback(async (e?: React.FormEvent<HTMLFormElement>) => {
    e?.preventDefault()
    
    if (!validateAll()) return
    
    setIsSubmitting(true)
    try {
      await onSubmit(values)
      setSubmitCount(prev => prev + 1)
    } finally {
      setIsSubmitting(false)
    }
  }, [validateAll, onSubmit, values])

  const setValues = useCallback((newValues: TableData) => {
    setValuesState(newValues)
    setErrors({})
    setTouched({})
  }, [])

  const setFieldValue = useCallback((key: string, value: any) => {
    setValuesState(prev => ({ ...prev, [key]: value }))
  }, [])

  const setFieldError = useCallback((key: string, error: string | undefined) => {
    setErrors(prev => ({ ...prev, [key]: error || '' }))
  }, [])

  const resetForm = useCallback((newValues?: TableData) => {
    setValuesState(newValues || initialValues)
    setErrors({})
    setTouched({})
  }, [initialValues])

  const getFieldProps = useCallback((key: string) => ({
    value: values[key] ?? '',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement> | any) => {
      const value = e?.target?.value ?? e
      handleChange(key, value)
    },
    onBlur: () => handleBlur(key),
    error: errors[key],
    'aria-invalid': !!errors[key],
  }), [values, errors, handleChange, handleBlur])

  return {
    values,
    errors,
    touched,
    dirty,
    isSubmitting,
    submitCount,
    handleChange,
    handleBlur,
    handleSubmit,
    setValues,
    setFieldValue,
    setFieldError,
    resetForm,
    validateField,
    validateAll,
    getFieldProps,
  }
}