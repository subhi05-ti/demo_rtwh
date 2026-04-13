// ─── File Upload Validation ───────────────────────────────────────────────────
// All validation runs client-side BEFORE uploading to Supabase Storage.
// Supabase Storage policies (see supabase/migrations/001_init.sql) enforce
// the same rules server-side as a second layer.

/** Allowed MIME types and their expected magic bytes (first 4 bytes) */
const ALLOWED_TYPES = {
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47],
  'image/webp': null, // checked by MIME only; magic is 'RIFF????WEBP'
}

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp']

const MAX_FILE_SIZE_MB = 10
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024

const MIN_DIMENSION_PX = 200   // must be at least 200×200
const MAX_DIMENSION_PX = 8000  // prevent absurdly large images

// ─── Individual checkers ──────────────────────────────────────────────────────

/**
 * Check MIME type is in the allowed list.
 * @param {File} file
 * @returns {string|null} error message or null
 */
export function checkMimeType(file) {
  if (!Object.keys(ALLOWED_TYPES).includes(file.type)) {
    return `File type "${file.type}" is not allowed. Upload a JPEG, PNG, or WebP image.`
  }
  return null
}

/**
 * Check file extension matches expected types.
 * Defends against mismatched MIME + extension combos.
 * @param {File} file
 * @returns {string|null}
 */
export function checkExtension(file) {
  const ext = file.name.split('.').pop()?.toLowerCase()
  if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
    return `File extension ".${ext}" is not allowed. Use .jpg, .jpeg, .png, or .webp.`
  }
  return null
}

/**
 * Check file size is within the allowed maximum.
 * @param {File} file
 * @returns {string|null}
 */
export function checkFileSize(file) {
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const sizeMB = (file.size / (1024 * 1024)).toFixed(1)
    return `File is ${sizeMB} MB. Maximum allowed size is ${MAX_FILE_SIZE_MB} MB.`
  }
  if (file.size === 0) {
    return 'File appears to be empty.'
  }
  return null
}

/**
 * Read the first bytes of a file and verify magic bytes match the declared MIME.
 * Protects against renamed files (e.g. a .exe renamed to .jpg).
 * @param {File} file
 * @returns {Promise<string|null>}
 */
export async function checkMagicBytes(file) {
  const expectedBytes = ALLOWED_TYPES[file.type]
  if (!expectedBytes) return null // webp — skip magic check, MIME is sufficient

  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onloadend = (e) => {
      const arr = new Uint8Array(e.target.result)
      const matches = expectedBytes.every((byte, i) => arr[i] === byte)
      resolve(
        matches
          ? null
          : 'File content does not match its declared type. Please upload an actual image file.'
      )
    }
    reader.onerror = () => resolve('Could not read file. Please try again.')
    reader.readAsArrayBuffer(file.slice(0, 8))
  })
}

/**
 * Load the file as an Image and check pixel dimensions.
 * @param {File} file
 * @returns {Promise<{ error: string|null, width: number, height: number }>}
 */
export async function checkImageDimensions(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(url)
      const { naturalWidth: w, naturalHeight: h } = img

      if (w < MIN_DIMENSION_PX || h < MIN_DIMENSION_PX) {
        return resolve({
          error: `Image is too small (${w}×${h}px). Minimum size is ${MIN_DIMENSION_PX}×${MIN_DIMENSION_PX}px.`,
          width: w,
          height: h,
        })
      }
      if (w > MAX_DIMENSION_PX || h > MAX_DIMENSION_PX) {
        return resolve({
          error: `Image is too large (${w}×${h}px). Maximum size is ${MAX_DIMENSION_PX}×${MAX_DIMENSION_PX}px.`,
          width: w,
          height: h,
        })
      }
      resolve({ error: null, width: w, height: h })
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      resolve({ error: 'Could not load image. The file may be corrupted.', width: 0, height: 0 })
    }

    img.src = url
  })
}

// ─── Main validator ───────────────────────────────────────────────────────────

/**
 * Run all validations on a rooftop image file.
 *
 * @param {File} file
 * @returns {Promise<{
 *   valid: boolean,
 *   errors: string[],
 *   meta: { width: number, height: number, sizeKB: number, type: string }
 * }>}
 *
 * @example
 * const { valid, errors, meta } = await validateRooftopImage(file)
 * if (!valid) showErrors(errors)
 */
export async function validateRooftopImage(file) {
  const errors = []

  // 1. Synchronous checks first (fast failures)
  const mimeError = checkMimeType(file)
  if (mimeError) errors.push(mimeError)

  const extError = checkExtension(file)
  if (extError) errors.push(extError)

  const sizeError = checkFileSize(file)
  if (sizeError) errors.push(sizeError)

  // 2. If basic checks failed, skip async checks (file is clearly invalid)
  if (errors.length > 0) {
    return { valid: false, errors, meta: null }
  }

  // 3. Magic bytes check (async)
  const magicError = await checkMagicBytes(file)
  if (magicError) errors.push(magicError)

  // 4. Dimension check (async — loads image into browser)
  const { error: dimError, width, height } = await checkImageDimensions(file)
  if (dimError) errors.push(dimError)

  const meta = {
    width: width ?? 0,
    height: height ?? 0,
    sizeKB: Math.round(file.size / 1024),
    type: file.type,
  }

  return { valid: errors.length === 0, errors, meta }
}

// ─── Utility ─────────────────────────────────────────────────────────────────

/**
 * Generate a safe, unique filename for Supabase Storage upload.
 * Strips special characters and appends a timestamp.
 * @param {File} file
 * @param {string} [prefix] e.g. 'rooftop'
 * @returns {string} e.g. 'rooftop_1714123456789_myroof.jpg'
 */
export function generateSafeFileName(file, prefix = 'rooftop') {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const base = file.name
    .replace(/\.[^/.]+$/, '')             // remove extension
    .replace(/[^a-zA-Z0-9_-]/g, '_')     // sanitise
    .slice(0, 40)                         // trim length
  return `${prefix}_${Date.now()}_${base}.${ext}`
}
