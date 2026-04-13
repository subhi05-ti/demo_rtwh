// import supabase from './supabaseClient'

// const useSupabase = !!(import.meta.env.VITE_USE_SUPABASE === 'true' && supabase)

// async function saveProject(project) {
//   if (useSupabase) {
//     const { data, error } = await supabase.from('projects').insert([project])
//     if (error) throw error
//     return data
//   }

//   // fallback: POST to /api/projects (server-side REST)
//   const res = await fetch('/api/projects', {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(project)
//   })
//   if (!res.ok) throw new Error(`API error ${res.status}`)
//   return res.json()
// }

// async function uploadRooftopImage(file) {
//   if (useSupabase) {
//     // store in public bucket 'rooftops' and return public URL
//     const filePath = `rooftops/${Date.now()}_${file.name}`
//     const { data, error } = await supabase.storage
//       .from('rooftops')
//       .upload(filePath, file, { cacheControl: '3600', upsert: false })
//     if (error) throw error
//     const { publicUrl } = supabase.storage.from('rooftops').getPublicUrl(filePath)
//     return { url: publicUrl }
//   }

//   // fallback: multipart POST to /api/uploads
//   const form = new FormData()
//   form.append('file', file)
//   const res = await fetch('/api/uploads', { method: 'POST', body: form })
//   if (!res.ok) throw new Error(`Upload failed ${res.status}`)
//   return res.json()
// }

// export { saveProject, uploadRooftopImage, useSupabase }



// claude

import { supabase, isSupabaseEnabled } from './supabaseClient'
import { validateRooftopImage, generateSafeFileName } from './validation/fileValidation'
import { validateSchema, fullProjectSchema } from './validation/projectSchema'
 
const BUCKET = 'rooftops'
const PROJECTS_TABLE = 'projects'
 
// ─── Error helper ─────────────────────────────────────────────────────────────
 
class ApiError extends Error {
  constructor(message, code, details = null) {
    super(message)
    this.name = 'ApiError'
    this.code = code          // e.g. 'VALIDATION_ERROR', 'UPLOAD_FAILED'
    this.details = details    // field-level error map or raw error
  }
}
 
// ─── Image Upload ─────────────────────────────────────────────────────────────
 
/**
 * Validate and upload a rooftop image.
 *
 * @param {File} file
 * @returns {Promise<{ url: string, path: string, meta: object }>}
 * @throws {ApiError}
 */
export async function uploadRooftopImage(file) {
  // 1. Client-side validation (fast, before any network call)
  const { valid, errors, meta } = await validateRooftopImage(file)
  if (!valid) {
    throw new ApiError(
      'Image validation failed',
      'VALIDATION_ERROR',
      { file: errors }
    )
  }
 
  const safeFileName = generateSafeFileName(file, 'rooftop')
 
  if (isSupabaseEnabled) {
    // 2a. Upload via Supabase Storage
    const { data, error } = await supabase.storage
      .from(BUCKET)
      .upload(safeFileName, file, {
        cacheControl: '3600',
        upsert: false,
        contentType: file.type,
      })
 
    if (error) {
      // Surface Supabase storage policy rejections clearly
      throw new ApiError(
        `Upload failed: ${error.message}`,
        'UPLOAD_FAILED',
        error
      )
    }
 
    const { data: urlData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(data.path)
 
    return { url: urlData.publicUrl, path: data.path, meta }
  }
 
  // 2b. Fallback: REST endpoint
  const formData = new FormData()
  formData.append('file', file, safeFileName)
 
  const res = await fetch('/api/uploads', { method: 'POST', body: formData })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(
      body.message ?? `Upload failed (HTTP ${res.status})`,
      'UPLOAD_FAILED',
      body
    )
  }
 
  const json = await res.json()
  return { url: json.url, path: json.path, meta }
}
 
// ─── Project CRUD ─────────────────────────────────────────────────────────────
 
/**
 * Validate and save a new project.
 *
 * @param {object} projectData — shape defined by fullProjectSchema
 * @returns {Promise<{ id: string, createdAt: string }>}
 * @throws {ApiError}
 */
export async function saveProject(projectData) {
  // 1. Full schema validation before any network call
  const { success, data, errors } = validateSchema(fullProjectSchema, projectData)
  if (!success) {
    throw new ApiError('Project data is invalid', 'VALIDATION_ERROR', errors)
  }
 
  // 2. Shape payload for storage
  const payload = {
    name: data.projectName,
    owner_name: data.ownerName,
    contact_email: data.contactEmail || null,
    contact_phone: data.contactPhone || null,
    primary_uses: data.primaryUses,
    building_type: data.buildingType,
    number_of_floors: data.numberOfFloors,
    address: data.address,
    city: data.city,
    state: data.state,
    pincode: data.pincode,
    latitude: data.latitude ?? null,
    longitude: data.longitude ?? null,
    roof_area: data.roofArea,
    roof_type: data.roofType,
    roof_condition: data.roofCondition,
    rooftop_image_url: data.rooftopImageUrl || null,
    number_of_people: data.numberOfPeople,
    daily_water_usage: data.dailyWaterUsage,
    water_cost_per_kl: data.waterCostPerKL,
    water_source: data.waterSource,
    budget_range: data.budgetRange,
    priorities: data.priorities,
  }
 
  if (isSupabaseEnabled) {
    const { data: row, error } = await supabase
      .from(PROJECTS_TABLE)
      .insert([payload])
      .select('id, created_at')
      .single()
 
    if (error) {
      // Map Supabase constraint violation codes to readable messages
      if (error.code === '23514') {
        throw new ApiError(
          'Data failed database constraint checks. Please review your inputs.',
          'CONSTRAINT_VIOLATION',
          error
        )
      }
      throw new ApiError(
        `Failed to save project: ${error.message}`,
        'SAVE_FAILED',
        error
      )
    }
 
    return { id: row.id, createdAt: row.created_at }
  }
 
  // Fallback REST
  const res = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
 
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new ApiError(
      body.message ?? `Save failed (HTTP ${res.status})`,
      'SAVE_FAILED',
      body
    )
  }
 
  return res.json()
}
 
/**
 * Fetch all projects for the current user.
 * @returns {Promise<object[]>}
 */
export async function fetchProjects() {
  if (isSupabaseEnabled) {
    const { data, error } = await supabase
      .from(PROJECTS_TABLE)
      .select('*')
      .order('created_at', { ascending: false })
 
    if (error) throw new ApiError(`Failed to fetch projects: ${error.message}`, 'FETCH_FAILED', error)
    return data ?? []
  }
 
  const res = await fetch('/api/projects')
  if (!res.ok) throw new ApiError(`Fetch failed (HTTP ${res.status})`, 'FETCH_FAILED')
  return res.json()
}
 
/**
 * Fetch a single project by ID.
 * @param {string} id
 */
export async function fetchProject(id) {
  if (isSupabaseEnabled) {
    const { data, error } = await supabase
      .from(PROJECTS_TABLE)
      .select('*')
      .eq('id', id)
      .single()
 
    if (error) throw new ApiError(`Project not found: ${error.message}`, 'NOT_FOUND', error)
    return data
  }
 
  const res = await fetch(`/api/projects/${id}`)
  if (!res.ok) throw new ApiError(`Fetch failed (HTTP ${res.status})`, 'FETCH_FAILED')
  return res.json()
}
 
/**
 * Delete a project and its associated rooftop image.
 * @param {string} id
 * @param {string|null} imagePath — Supabase storage path (not the full URL)
 */
export async function deleteProject(id, imagePath = null) {
  if (isSupabaseEnabled) {
    if (imagePath) {
      await supabase.storage.from(BUCKET).remove([imagePath])
    }
 
    const { error } = await supabase.from(PROJECTS_TABLE).delete().eq('id', id)
    if (error) throw new ApiError(`Delete failed: ${error.message}`, 'DELETE_FAILED', error)
    return true
  }
 
  const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new ApiError(`Delete failed (HTTP ${res.status})`, 'DELETE_FAILED')
  return true
}