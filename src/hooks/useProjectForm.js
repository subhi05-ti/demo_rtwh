/**
 * useProjectForm.js
 *
 * Unified form hook for the multi-step project workflow.
 * Combines React Hook Form + Zod resolver + server-side error surfacing.
 *
 * Usage in any step component:
 *   const { register, errors, trigger, getValues, setServerError } = useProjectStep('projectDetails')
 */

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback } from 'react'
import {
  projectDetailsSchema,
  locationSchema,
  rooftopSchema,
  householdSchema,
  fullProjectSchema,
} from '../lib/validation/projectSchema'

// Map step names to their schemas
const STEP_SCHEMAS = {
  projectDetails: projectDetailsSchema,
  location: locationSchema,
  rooftop: rooftopSchema,
  household: householdSchema,
  full: fullProjectSchema,
}

/**
 * Hook for a single form step.
 *
 * @param {'projectDetails'|'location'|'rooftop'|'household'|'full'} step
 * @param {object} [defaultValues]
 */
export function useProjectStep(step, defaultValues = {}) {
  const schema = STEP_SCHEMAS[step]
  if (!schema) throw new Error(`Unknown form step: "${step}"`)

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues,
    mode: 'onTouched',       // validate on blur, then live-update on change
    reValidateMode: 'onChange',
  })

  /**
   * Surface a server/API error onto a specific field.
   * Call this after catching an ApiError with code 'VALIDATION_ERROR'.
   *
   * @param {Record<string, string>} fieldErrors — map of fieldName → message
   *
   * @example
   * try { await saveProject(data) }
   * catch (e) {
   *   if (e.code === 'VALIDATION_ERROR') setServerErrors(e.details)
   * }
   */
  const setServerErrors = useCallback(
    (fieldErrors) => {
      for (const [field, message] of Object.entries(fieldErrors ?? {})) {
        form.setError(field, { type: 'server', message })
      }
    },
    [form]
  )

  /**
   * Validate the current step's fields and return whether they all pass.
   * Call before advancing to the next step.
   */
  const validateStep = useCallback(async () => {
    const fields = Object.keys(schema.shape ?? {})
    return form.trigger(fields)
  }, [form, schema])

  return {
    ...form,
    setServerErrors,
    validateStep,
    // Convenience alias — errors object with message strings
    errors: form.formState.errors,
    isSubmitting: form.formState.isSubmitting,
    isDirty: form.formState.isDirty,
    isValid: form.formState.isValid,
  }
}

/**
 * Extracts a plain error message string from an RHF error object.
 * Safe to call with undefined.
 *
 * @param {object|undefined} error
 * @returns {string}
 */
export function getErrorMessage(error) {
  if (!error) return ''
  if (typeof error.message === 'string') return error.message
  return 'Invalid value'
}
