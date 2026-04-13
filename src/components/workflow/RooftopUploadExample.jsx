/**
 * RooftopUploadExample.jsx
 *
 * Shows how to integrate validateRooftopImage + uploadRooftopImage
 * into your existing RooftopUploadAuto.jsx component.
 *
 * Copy the relevant logic into your actual component.
 */

import { useState, useCallback } from 'react'
import { validateRooftopImage } from '@/lib/validation/fileValidation'
import { uploadRooftopImage } from '@/lib/apiClient'

export default function RooftopUploadExample({ onUploadComplete }) {
  const [fileErrors, setFileErrors] = useState([])
  const [fileMeta, setFileMeta] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const [preview, setPreview] = useState(null)

  const handleFileChange = useCallback(async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Reset state
    setFileErrors([])
    setFileMeta(null)
    setUploadError(null)
    setPreview(null)

    // 1. Validate before showing preview or uploading
    const { valid, errors, meta } = await validateRooftopImage(file)

    if (!valid) {
      setFileErrors(errors)
      return
    }

    // 2. Show preview and file info
    setFileMeta(meta)
    setPreview(URL.createObjectURL(file))

    // 3. Upload to Supabase (or REST fallback)
    setUploading(true)
    try {
      const result = await uploadRooftopImage(file)
      onUploadComplete?.(result)        // pass { url, path, meta } to parent
    } catch (err) {
      if (err.code === 'VALIDATION_ERROR') {
        setFileErrors(Object.values(err.details?.file ?? [err.message]))
      } else {
        setUploadError(err.message)
      }
    } finally {
      setUploading(false)
    }
  }, [onUploadComplete])

  return (
    <div className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Upload Rooftop Image</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          className="mt-1 block w-full text-sm"
        />
      </label>

      {/* Validation errors */}
      {fileErrors.length > 0 && (
        <ul className="rounded-md border border-red-300 bg-red-50 p-3 space-y-1">
          {fileErrors.map((err, i) => (
            <li key={i} className="text-sm text-red-700 flex items-start gap-2">
              <span>⚠</span> {err}
            </li>
          ))}
        </ul>
      )}

      {/* Upload error */}
      {uploadError && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded p-2">
          Upload failed: {uploadError}
        </p>
      )}

      {/* Upload in progress */}
      {uploading && (
        <p className="text-sm text-blue-600">Uploading image…</p>
      )}

      {/* Preview + file info */}
      {preview && fileMeta && !uploading && (
        <div className="rounded-lg border p-3 space-y-2">
          <img
            src={preview}
            alt="Rooftop preview"
            className="w-full max-h-48 object-cover rounded"
          />
          <p className="text-xs text-muted-foreground">
            {fileMeta.width}×{fileMeta.height}px — {fileMeta.sizeKB} KB — {fileMeta.type}
          </p>
        </div>
      )}
    </div>
  )
}
