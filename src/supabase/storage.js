/**
 * Supabase Storage helpers for the migrated image folders:
 *   - happyclient
 *   - gallery
 *   - photos (packages, destinations, reviews, route-destinations)
 *
 * Returns the same `{ url, storagePath, fileName }` shape as the Firebase
 * storage helper so callers can stay agnostic.
 */
import { supabase } from './client'

export const SUPABASE_FOLDERS = {
  happyclient: 'happyclient',
  gallery: 'gallery',
  packages: 'photos',
  destinations: 'photos',
  reviews: 'photos',
  'route-destinations': 'photos',
}

/** Path prefix inside the bucket for folders that share a bucket. */
export const SUPABASE_PATH_PREFIX = {
  packages: 'packages',
  destinations: 'destinations',
  reviews: 'reviews',
  'route-destinations': 'route-destinations',
}

const MAX_BYTES = 10 * 1024 * 1024
const ALLOWED = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/heic', 'image/heif']

function randomSuffix() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function isHeic(file) {
  const t = (file?.type || '').toLowerCase()
  const name = (file?.name || '').toLowerCase()
  return t.includes('heic') || t.includes('heif') || name.endsWith('.heic') || name.endsWith('.heif')
}

/** Convert a File to a WebP Blob via canvas when the browser can decode it. */
async function toWebpBlob(file) {
  // Try native decoding first (works for jpeg/png/webp in all modern browsers).
  let bitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    if (isHeic(file)) {
      throw new Error('HEIC/HEIF images could not be decoded by this browser. Please convert to JPG/PNG/WEBP first.')
    }
    throw new Error('Could not read this image. Please choose a JPG, PNG or WEBP file.')
  }
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close?.()
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.92))
  if (!blob) throw new Error('Image conversion failed. Please try another file.')
  return { blob, ext: 'webp' }
}

export function validateSupabaseImageFile(file) {
  if (!file) return
  const t = (file.type || '').toLowerCase()
  const name = (file.name || '').toLowerCase()
  const ok = ALLOWED.includes(t) || name.endsWith('.heic') || name.endsWith('.heif') ||
    name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png') || name.endsWith('.webp')
  if (!ok) throw new Error('Unsupported file type. Please choose a JPG, PNG, WEBP or HEIC image.')
  if (file.size > MAX_BYTES) throw new Error('That image is too large. Maximum size is 10 MB.')
}

export async function uploadSupabaseImage({ file, bucket, entityId = null, pathPrefix = null, onProgress }) {
  if (!supabase) throw new Error('Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')

  // Verify an authenticated Supabase session exists before attempting the
  // upload — without it the INSERT is rejected by RLS with a 403.
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession()
  if (sessionError) {
    console.error('[SupabaseStorage] getSession error:', sessionError.message)
    throw new Error('Could not verify the Supabase session: ' + (sessionError.message || 'unknown error'))
  }
  const session = sessionData?.session
  if (!session?.user?.id || !session?.access_token) {
    console.error('[SupabaseStorage] No authenticated Supabase session. supabaseReady should be false.')
    throw new Error('Please authenticate with Supabase before uploading.')
  }
  // (diagnostic moved below where cleanBucket/objectPath are defined)

  validateSupabaseImageFile(file)
  onProgress?.(10)
  const { blob, ext } = await toWebpBlob(file)
  onProgress?.(40)
  const cleanBucket = String(bucket).replace(/^\/+|\/+$/g, '')
  const cleanEntity = entityId ? String(entityId).replace(/[^a-zA-Z0-9._-]/g, '-') : 'uploads'
  const fileName = `${randomSuffix()}.${ext}`
  const objectPath = pathPrefix
    ? `${pathPrefix}/${cleanEntity}/${fileName}`
    : `${cleanEntity}/${fileName}`
  console.info('[SupabaseStorage] uploading, user:', session.user.id, 'bucket:', cleanBucket, 'path:', objectPath)
  const { error } = await supabase.storage.from(cleanBucket).upload(objectPath, blob, {
    contentType: `image/${ext}`,
    upsert: false,
  })
  if (error) {
    const msg = (error.message || '').toLowerCase()
    if (msg.includes('row-level security') || msg.includes('permission') || error.status === 403) {
      console.error('[SupabaseStorage] RLS denied. session user:', session.user.id, 'error:', error.message, error)
      throw new Error('Supabase Storage permission denied. Check the authenticated user and deployed INSERT policy.')
    }
    if (msg.includes('bucket') && msg.includes('not found')) {
      throw new Error('The configured Supabase Storage bucket does not exist.')
    }
    throw new Error(error.message || 'Upload failed.')
  }
  onProgress?.(90)
  const { data } = supabase.storage.from(cleanBucket).getPublicUrl(objectPath)
  onProgress?.(100)
  return { url: data.publicUrl, storagePath: `${cleanBucket}/${objectPath}`, fileName, bucket: cleanBucket }
}

export async function deleteSupabaseImage(bucket, storagePath) {
  if (!supabase || !bucket || !storagePath) return false
  // storagePath may be "bucket/objectPath" or just "objectPath"
  let b = bucket
  let objectPath = storagePath
  if (storagePath.startsWith(`${bucket}/`)) {
    objectPath = storagePath.slice(bucket.length + 1)
  } else if (storagePath.includes('/') && !storagePath.startsWith(bucket)) {
    // allow "bucket/path" passed as storagePath with bucket omitted
  }
  const { error } = await supabase.storage.from(b).remove([objectPath])
  if (error) throw new Error(error.message || 'Could not delete the image.')
  return true
}

export async function listSupabaseImages(bucket, prefix = '') {
  if (!supabase) return []
  const { data, error } = await supabase.storage.from(bucket).list(prefix, { limit: 100, sortBy: { column: 'created_at', order: 'desc' } })
  if (error) return []
  const items = []
  for (const f of data || []) {
    if (!f.name) continue
    const path = prefix ? `${prefix}/${f.name}` : f.name
    const { data: u } = supabase.storage.from(bucket).getPublicUrl(path)
    items.push({ name: f.name, storagePath: `${bucket}/${path}`, url: u.publicUrl })
  }
  return items
}
