import { z } from 'zod'

// ─── Reusable field primitives ────────────────────────────────────────────────

const nonEmptyString = (label) =>
  z.string({ required_error: `${label} is required` }).trim().min(1, `${label} is required`)

const positiveNumber = (label, max) =>
  z
    .number({ required_error: `${label} is required`, invalid_type_error: `${label} must be a number` })
    .positive(`${label} must be greater than 0`)
    .max(max, `${label} must be less than ${max}`)

// ─── Step 1: Project Details ───────────────────────────────────────────────────

export const projectDetailsSchema = z.object({
  projectName: nonEmptyString('Project name')
    .min(3, 'Project name must be at least 3 characters')
    .max(100, 'Project name must be under 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_.,()]+$/,
      'Project name contains invalid characters'
    ),

  ownerName: nonEmptyString('Owner name')
    .min(2, 'Owner name must be at least 2 characters')
    .max(80, 'Owner name must be under 80 characters'),

  contactEmail: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .max(150, 'Email is too long')
    .optional()
    .or(z.literal('')),

  contactPhone: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number')
    .optional()
    .or(z.literal('')),

  primaryUses: z
    .array(z.string())
    .min(1, 'Select at least one primary use')
    .max(5, 'Select up to 5 primary uses'),

  buildingType: z.enum(
    ['residential', 'commercial', 'industrial', 'institutional', 'mixed'],
    { required_error: 'Select a building type' }
  ),

  numberOfFloors: z
    .number({ invalid_type_error: 'Enter a valid number' })
    .int('Number of floors must be a whole number')
    .min(1, 'Must have at least 1 floor')
    .max(50, 'Maximum 50 floors supported'),
})

// ─── Step 2: Location ─────────────────────────────────────────────────────────

export const locationSchema = z.object({
  address: nonEmptyString('Address').max(200, 'Address is too long'),

  city: nonEmptyString('City')
    .max(80, 'City name is too long')
    .regex(/^[a-zA-Z\s\u0900-\u097F]+$/, 'City name contains invalid characters'),

  state: nonEmptyString('State'),

  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),

  latitude: z
    .number({ invalid_type_error: 'Invalid latitude' })
    .min(-90)
    .max(90)
    .optional(),

  longitude: z
    .number({ invalid_type_error: 'Invalid longitude' })
    .min(-180)
    .max(180)
    .optional(),
})

// ─── Step 3: Rooftop ─────────────────────────────────────────────────────────

export const rooftopSchema = z.object({
  roofArea: positiveNumber('Roof area', 100_000)
    .min(10, 'Roof area must be at least 10 sq ft'),

  roofType: z.enum(
    ['flat', 'sloped', 'metal', 'rcc', 'clay_tile', 'other'],
    { required_error: 'Select a roof type' }
  ),

  roofCondition: z.enum(
    ['excellent', 'good', 'fair', 'poor'],
    { required_error: 'Select roof condition' }
  ),

  // Image URL set after upload — validated separately (see fileValidation.js)
  rooftopImageUrl: z.string().url('Invalid image URL').optional().or(z.literal('')),
})

// ─── Step 4: Household Inputs ─────────────────────────────────────────────────

export const householdSchema = z.object({
  numberOfPeople: positiveNumber('Number of people', 500)
    .int('Must be a whole number')
    .min(1, 'At least 1 person required'),

  dailyWaterUsage: positiveNumber('Daily water usage', 50_000),   // litres/day

  waterCostPerKL: positiveNumber('Water cost', 10_000),            // ₹ per kL

  waterSource: z.enum(
    ['municipal', 'borewell', 'tanker', 'mixed', 'other'],
    { required_error: 'Select current water source' }
  ),

  budgetRange: z.enum(
    ['under_25k', '25k_75k', '75k_150k', '150k_300k', 'above_300k'],
    { required_error: 'Select a budget range' }
  ),

  priorities: z
    .array(z.enum(['cost', 'quality', 'capacity', 'maintenance', 'eco']))
    .min(1, 'Select at least one priority')
    .max(3, 'Select up to 3 priorities'),
})

// ─── Combined full-project schema (for final save) ───────────────────────────

export const fullProjectSchema = projectDetailsSchema
  .merge(locationSchema)
  .merge(rooftopSchema)
  .merge(householdSchema)

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Validate a partial data object against a schema.
 * Returns { success, data, errors } — errors is a flat map of field → message.
 */
export function validateSchema(schema, data) {
  const result = schema.safeParse(data)
  if (result.success) return { success: true, data: result.data, errors: {} }

  const errors = {}
  for (const issue of result.error.issues) {
    const key = issue.path.join('.')
    if (!errors[key]) errors[key] = issue.message
  }
  return { success: false, data: null, errors }
}

/**
 * Validate a single field value against a schema key.
 * Useful for real-time per-field validation.
 */
export function validateField(schema, fieldName, value) {
  const partial = z.object({ [fieldName]: schema.shape[fieldName] })
  const result = partial.safeParse({ [fieldName]: value })
  if (result.success) return null
  return result.error.issues[0]?.message ?? 'Invalid value'
}
