import { addDoc, collection, serverTimestamp } from 'firebase/firestore'
import {
  deleteDocById,
  fetchDocById,
  pruneUndefined,
  subscribeCollection,
  updateDocFields,
} from '../firestore'
import { db } from '../config'
import { useSubscription } from '../hooks'

/**
 * `enquiries` collection service — PHASE 2B.
 *
 * Field names match the Phase 1 UI/mock exactly (do not rename):
 *   name, phone, email, destination, packageName, travelDate, travellers,
 *   days, groupType, requirements, status, assignedTo, receivedAt
 * Phase 2 additions:
 *   referenceNumber  — human-readable "AH-ENQ-2026-K3F9" for display
 *   createdAt / updatedAt — server timestamps
 *
 * Document IDs are Firestore auto-IDs (safe paths); the reference number is
 * display-only. Statuses stay the Phase 1 set: New, Contacted, Quoted,
 * Converted, Closed (see data/constants.js ENQUIRY_STATUSES).
 *
 * An enquiry is a request for contact only — there is NO online booking and
 * NO online payment anywhere in this flow.
 */

const COLLECTION = 'enquiries'

const REFERENCE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // no lookalikes (I/L/O/0/1)

/** "AH-ENQ-2026-K3F9" — date + random suffix; unique by construction. */
export function makeEnquiryReference(now = new Date()) {
  let suffix = ''
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  for (const byte of bytes) suffix += REFERENCE_ALPHABET[byte % REFERENCE_ALPHABET.length]
  return `AH-ENQ-${now.getFullYear()}-${suffix}`
}

/** Live list of every enquiry (admin inbox). Newest-first sorting happens in
 * the page exactly as in Phase 1 — via the receivedAt string. */
export function subscribeEnquiries() {
  return (onData, onError) => subscribeCollection(COLLECTION, { onData, onError })
}

/** One-shot read of a single enquiry. */
export const getEnquiry = (id) => fetchDocById(COLLECTION, id)

/**
 * Create an enquiry from the customer form. Values must already be validated.
 * Returns `{ id, referenceNumber }` so the success screen can show the
 * reference immediately.
 */
/**
 * Public/customer fields only. The Firestore create rule enforces the same
 * allow-list, so an injected `assignedTo`, `receivedAt` or any other internal
 * field is rejected at the database rather than trusted from the UI. The one
 * workflow field a public submission may carry is `status: "New"` — the rule
 * requires exactly that value, so a visitor can never self-assign Converted.
 */
const PUBLIC_FIELDS = [
  'name',
  'phone',
  'email',
  'destination',
  'packageName',
  'travelDate',
  'travellers',
  'days',
  'groupType',
  'requirements',
]

/** Default workflow status for rows submitted before status was stored. */
export function enquiryStatus(enquiry) {
  return enquiry?.status ?? 'New'
}

/**
 * WhatsApp deep link to the CUSTOMER's own number (never the company's).
 * Normalises Indian numbers: 10 digits → 91-prefixed international form.
 */
export function customerWhatsappLink(phone, message = '') {
  let digits = String(phone ?? '').replace(/\D/g, '')
  digits = digits.replace(/^0+/, '') // drop trunk 0 / 00 international prefix zeros
  if (digits.length === 10) digits = '91' + digits
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/'
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

/** receivedAt is legacy; new submissions fall back to createdAt. */
export function enquiryReceivedAt(enquiry) {
  if (enquiry?.receivedAt) return enquiry.receivedAt
  const created = enquiry?.createdAt
  if (created?.toDate) return created.toDate().toISOString()
  if (created instanceof Date) return created.toISOString()
  if (typeof created === 'string') return created
  return ''
}

export async function createEnquiry(values) {
  const payload = {}
  for (const field of PUBLIC_FIELDS) {
    if (values?.[field] !== undefined) payload[field] = values[field]
  }
  payload.referenceNumber = makeEnquiryReference()
  payload.status = 'New'
  payload.createdAt = serverTimestamp()
  payload.updatedAt = serverTimestamp()

  try {
    const reference = await addDoc(collection(db, COLLECTION), pruneUndefined(payload))
    return { id: reference.id, referenceNumber: payload.referenceNumber }
  } catch (error) {
    throw normalize(error)
  }
}

/** Partial update — status changes, assignee edits and internal notes. */
export async function updateEnquiryFields(id, fields) {
  try {
    await updateDocFields(COLLECTION, id, fields)
  } catch (error) {
    throw normalize(error)
  }
}

/**
 * Permanently delete one enquiry by document ID. Admin-only: the UI hides
 * the action from Staff/Tester, and firestore.rules (`allow delete:
 * if isAdmin()`) independently denies every non-admin delete — including
 * direct Firestore requests — so this can never remove other records.
 */
export async function deleteEnquiry(id) {
  try {
    await deleteDocById(COLLECTION, id)
  } catch (error) {
    if (error?.code === 'permission-denied' || error?.cause?.code === 'permission-denied') {
      throw Object.assign(
        new Error('You do not have permission to delete enquiries. Only Admin can permanently delete an enquiry.'),
        { cause: error, code: 'permission-denied' },
      )
    }
    throw normalize(error)
  }
}

function normalize(error) {
  if (error?.code === 'permission-denied') {
    return Object.assign(new Error('The enquiry could not be submitted right now. Please call or WhatsApp us instead.'), { cause: error, code: error.code })
  }
  if (error?.code === 'unavailable' || error?.code === 'network-request-failed') {
    return Object.assign(new Error('No internet connection — please check your network and try again.'), { cause: error, code: error.code })
  }
  return Object.assign(new Error('Something went wrong while saving your enquiry. Please try again.'), { cause: error, code: error?.code ?? 'unknown' })
}

/** All enquiries — admin management screen. */
export function useEnquiries() {
  return useSubscription(subscribeEnquiries())
}
