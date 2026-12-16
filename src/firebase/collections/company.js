import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { company as staticCompany, isValidGstin, normaliseGstin } from '../../data/company'
import { normalizeError, subscribeDoc } from '../firestore'
import { useSubscription } from '../hooks'
import { db } from '../config'

/**
 * Company profile settings — single source of truth for the invoice GSTIN.
 *
 * Stored in `company/profile` (the `company` collection is publicly readable,
 * writable by admins only). The static `src/data/company.js` profile remains
 * the fallback for first-run deployments and for non-GSTIN fields; once the
 * document exists, its GSTIN overrides the static value everywhere the hook is
 * used (Company Settings, invoice generator, About page, TrustStrip).
 *
 * Historical invoices never read this document: they keep the `sellerGstin`
 * snapshot saved when they were generated.
 */

const COLLECTION = 'company'
const DOC_ID = 'profile'

/** Live company settings document (null until it has been saved once). */
export function subscribeCompanyProfile() {
  return (onData, onError) =>
    subscribeDoc(COLLECTION, DOC_ID, {
      onData,
      onError: (error) => onError?.(normalizeError(error)),
    })
}

/**
 * Effective company profile for rendering. Falls back to the static profile
 * while the Firestore document is loading or missing, so the site never shows
 * a blank GSTIN.
 */
export function useCompanyProfile() {
  const { data, loading, error, reload } = useSubscription(subscribeCompanyProfile())
  const gstin = normaliseGstin(data?.gstin ?? staticCompany.gstin)
  return {
    company: { ...staticCompany, ...(data ?? {}), gstin },
    gstin,
    profile: data,
    loading,
    error,
    reload,
  }
}

/**
 * Persist a new GSTIN. Admin-only by Firestore rules; the UI also gates the
 * page with `adminStrict`. Format is validated here and again in the form.
 * Historical bills are untouched.
 */
export async function saveCompanyGstin(value) {
  const gstin = normaliseGstin(value)
  if (!isValidGstin(gstin)) {
    throw new Error('Enter a valid 15-character GSTIN (format: 33ABCDE1234F1Z5).')
  }
  try {
    await setDoc(
      doc(db, COLLECTION, DOC_ID),
      { gstin, updatedAt: serverTimestamp() },
      { merge: true },
    )
    return gstin
  } catch (error) {
    throw normalizeError(error)
  }
}
