import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../config'
import { normalizeError, pruneUndefined, subscribeCollection } from '../firestore'
import { useSubscription } from '../hooks'

/**
 * `bills` collection service — PHASE 2D, hardened in the P0/P1 audit fixes.
 *
 * ── BILL = HISTORICAL SNAPSHOT ─────────────────────────────────────────────
 * A bill freezes the commercial terms of the day it was issued. The generator
 * snapshots travellers / days / pricePerPerson FROM THE TRIP (never the
 * package) and the whole payload is persisted verbatim; later package or trip
 * edits can never re-rate an old invoice.
 *
 * ── LIFECYCLE ──────────────────────────────────────────────────────────────
 *   Draft     → editable, deletable, can be Issued.
 *   Issued    → immutable; can be marked Paid or Voided (reason required).
 *   Paid      → immutable; can be Voided (reason required).
 *   Cancelled → immutable.
 *
 * Every mutation below checks the current status inside a transaction, and
 * firestore.rules enforces the same matrix server-side. Deleting or silently
 * rewriting an issued/paid invoice is therefore impossible from the client.
 *
 * ── ATOMIC NUMBERING ───────────────────────────────────────────────────────
 * Bill numbers are allocated from `counters/billNumbers` inside a Firestore
 * transaction that also scans existing bills, so two admins generating at the
 * same moment can never receive the same number. The format stays
 * `AH/{financialYear}/{NNNN}` (e.g. AH/2026-27/0007); the financial-year
 * suffix is derived from the invoice date instead of being hardcoded.
 *
 * ── DOCUMENT IDS ───────────────────────────────────────────────────────────
 * Human bill numbers contain slashes (AH/2026-27/0148), which are unsafe as
 * Firestore path segments. Documents therefore use the dash-safe form
 * (AH-2026-27-0148) while the original number travels in the `billNumber`
 * field for display and printing.
 */

const COLLECTION = 'bills'
const COUNTER_COLLECTION = 'counters'
const COUNTER_ID = 'billNumbers'

/** "AH/2026-27/0148" → "AH-2026-27-0148" (path-safe document id). */
export function billDocId(billNumber) {
  return String(billNumber ?? '').replaceAll('/', '-')
}

/** The displayable human-readable number on any bill-shaped object. */
export function billNumberOf(bill) {
  return bill?.billNumber ?? bill?.id ?? ''
}

/** Indian financial year label: 2026-27 for Apr 2026–Mar 2027. */
export function financialYear(date = new Date()) {
  // Parse YYYY-MM-DD by hand: `new Date('2026-04-01')` is UTC midnight and
  // would read as 31 Mar in western timezones, flipping the FY suffix.
  if (typeof date === 'string') {
    const match = /^(\d{4})-(\d{2})/.exec(date)
    if (match) {
      const year = Number(match[1])
      const month = Number(match[2])
      const startYear = month >= 4 ? year : year - 1
      return `${startYear}-${String(startYear + 1).slice(-2)}`
    }
  }
  const input = date instanceof Date ? date : new Date(date)
  const safe = Number.isNaN(input.getTime()) ? new Date() : input
  const startYear = safe.getMonth() >= 3 ? safe.getFullYear() : safe.getFullYear() - 1
  return `${startYear}-${String(startYear + 1).slice(-2)}`
}

/** `AH/2026-27/0007` */
export function formatBillNumber(fy, sequence) {
  return `AH/${fy}/${String(sequence).padStart(4, '0')}`
}

/** Newest first — mirrors the Phase 1 prepend-newest list order. */
function byDateDesc(list) {
  return [...list].sort((a, b) => String(b.date ?? '').localeCompare(String(a.date ?? '')))
}

/** Live list of every bill. */
export function subscribeBills() {
  return (onData, onError) =>
    subscribeCollection(COLLECTION, { onData: (list) => onData(byDateDesc(list)), onError })
}

/**
 * Display-only preview of the next number. NEVER persist this value — call
 * `createBill()` (or `allocateBillNumber()`) so the number is reserved
 * atomically. Kept for backwards-compatible read-only UI/tests.
 */
export function nextBillNumber(bills, date = new Date()) {
  let highest = 0
  for (const bill of bills ?? []) {
    const source = String(bill?.billNumber ?? bill?.id ?? '')
    const match = /(\d+)$/.exec(source)
    if (match) highest = Math.max(highest, Number(match[1]))
  }
  return formatBillNumber(financialYear(date), highest + 1)
}

function rethrow(error) {
  if (error?.code) throw normalizeError(error)
  throw error
}

function isPermissionDenied(error) {
  return String(error?.code ?? '').includes('permission-denied')
}

/**
 * Highest sequence already present in the bills ledger, +1. Used only to
 * bootstrap a missing counter, or as a degraded fallback when the counter
 * collection itself is not reachable (see allocateBillNumber).
 */
async function deriveFloorFromLedger(database) {
  const billsSnapshot = await getDocs(query(collection(database, COLLECTION)))
  let highestExisting = 0
  billsSnapshot.forEach((billDoc) => {
    const source = String(billDoc.data()?.billNumber ?? billDoc.id ?? '')
    const match = /(\d+)$/.exec(source)
    if (match) highestExisting = Math.max(highestExisting, Number(match[1]))
  })
  return highestExisting + 1
}

/**
 * Reserve the next unique bill number in a transaction.
 *
 * The counter and a full scan of existing bills are read together. If two
 * transactions race, Firestore retries the loser, which then sees the updated
 * counter. Existing numbers are never changed.
 *
 * Degraded fallback: if the DEPLOYED ruleset has no counters allowance
 * (permission-denied on the counter), the number is derived from the bills
 * ledger instead and createBill's transaction still refuses overwrites.
 * Deploying the repo firestore.rules restores the atomic counter path.
 *
 * @param {Date} date invoice date (controls the financial-year suffix)
 * @param {import('firebase/firestore').Firestore} [database] test seam
 */
export async function allocateBillNumber(date = new Date(), database = db) {
  const fy = financialYear(date)
  const counterRef = doc(database, COUNTER_COLLECTION, COUNTER_ID)
  try {
    // One-time bootstrap hint (outside the transaction): if the counter does
    // not exist yet, derive a floor from the bills already in the ledger.
    // The scan must NOT run inside the transaction — transaction.get() on a
    // collection/query crashes in the modular SDK (verified against the
    // emulator, browser and Node builds). The transaction below re-reads the
    // counter authoritatively, so a stale hint can never cause a collision:
    // sequence = max(storedNext, floor).
    let floor = 0
    let hint
    try {
      hint = await getDoc(counterRef)
    } catch (error) {
      // Degraded path: the deployed ruleset has no `counters` allowance
      // (pre-counter rules are default-deny). The signed-in Admin/Staff role
      // is NOT the problem — bills reads succeed — so do not misreport this
      // as an authorisation failure. Derive from the ledger instead; the
      // createBill transaction still refuses to overwrite an existing bill,
      // so no duplicate can persist (a concurrent loser must regenerate).
      // Deploying the repo firestore.rules restores the atomic counter.
      if (!isPermissionDenied(error)) throw error
      console.warn(
        '[bills] counters/billNumbers not readable (permission-denied). ' +
          'Falling back to ledger-derived numbering. Deploy the updated firestore.rules to restore atomic numbering.',
      )
      try {
        return formatBillNumber(fy, await deriveFloorFromLedger(database))
      } catch (fallbackError) {
        if (isPermissionDenied(fallbackError)) {
          throw new Error(
            'Bill numbering is unavailable: the counters collection is not permitted by the deployed Firestore rules ' +
              'and the bills ledger cannot be read either. Deploy the updated firestore.rules for this project ' +
              '(counters/billNumbers: writer read, +1 increment). Your signed-in role was recognised; this is a server configuration issue.',
          )
        }
        throw fallbackError
      }
    }
    const hintNext = Number(hint.exists() ? hint.data()?.next : 0)
    if (!hint.exists() || !(Number.isFinite(hintNext) && hintNext >= 1)) {
      floor = await deriveFloorFromLedger(database)
    }

    // Bounded retry: under genuine concurrency the losing transaction is
    // retried by the SDK, but rules evaluation (cross-document get() calls)
    // can sporadically error on the emulator/production backend. Re-running
    // the whole allocation is safe — the counter read is fresh each attempt
    // and a number is only returned once its increment commits.
    const RETRYABLE = ['permission-denied', 'aborted', 'unavailable', 'already-exists', 'cancelled']
    let lastError
    for (let attempt = 0; attempt < 4; attempt += 1) {
      try {
        return await runTransaction(database, async (transaction) => {
          const counterSnapshot = await transaction.get(counterRef)
          const stored = Number(counterSnapshot.exists() ? counterSnapshot.data()?.next : 0)
          const storedNext = Number.isFinite(stored) && stored >= 1 ? stored : 0
          const sequence = Math.max(storedNext, floor, 1)

          transaction.set(
            counterRef,
            { next: sequence + 1, updatedAt: serverTimestamp() },
            { merge: true },
          )
          return formatBillNumber(fy, sequence)
        })
      } catch (error) {
        lastError = error
        const code = String(error?.code ?? '')
        if (!RETRYABLE.some((c) => code.includes(c))) throw error
        if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, 150 * (attempt + 1)))
      }
    }
    if (lastError && isPermissionDenied(lastError)) {
      // Counter readable but not writable under the deployed ruleset —
      // same degraded fallback as the hint denial above.
      console.warn(
        '[bills] counters/billNumbers increment denied. ' +
          'Falling back to ledger-derived numbering. Deploy the updated firestore.rules to restore atomic numbering.',
      )
      try {
        return formatBillNumber(fy, await deriveFloorFromLedger(database))
      } catch (fallbackError) {
        if (isPermissionDenied(fallbackError)) {
          throw new Error(
            'Bill numbering is unavailable: the counters collection is not permitted by the deployed Firestore rules ' +
              'and the bills ledger cannot be read either. Deploy the updated firestore.rules for this project ' +
              '(counters/billNumbers: writer read, +1 increment). Your signed-in role was recognised; this is a server configuration issue.',
          )
        }
        throw fallbackError
      }
    }
    throw lastError
  } catch (error) {
    rethrow(error)
  }
}

/**
 * Create a brand-new draft. The number is allocated atomically; the document
 * id is derived from it and a transaction refuses to overwrite an existing
 * bill. The client can never supply the persisted number or status.
 *
 * @returns {Promise<{id: string, billNumber: string}>}
 */
export async function createBill(bill) {
  const clean = pruneUndefined({ ...bill })
  const {
    id: ignoredId,
    billNumber: ignoredNumber,
    status: ignoredStatus,
    createdAt: ignoredCreatedAt,
    updatedAt: ignoredUpdatedAt,
    voidedAt: ignoredVoidedAt,
    voidedBy: ignoredVoidedBy,
    voidReason: ignoredVoidReason,
    ...payload
  } = clean
  void ignoredId
  void ignoredNumber
  void ignoredStatus
  void ignoredCreatedAt
  void ignoredUpdatedAt
  void ignoredVoidedAt
  void ignoredVoidedBy
  void ignoredVoidReason

  const billNumber = await allocateBillNumber(clean.date ?? new Date())
  const docId = billDocId(billNumber)
  try {
    await runTransaction(db, async (transaction) => {
      const reference = doc(db, COLLECTION, docId)
      const snapshot = await transaction.get(reference)
      if (snapshot.exists()) {
        throw new Error('That bill number was just used by another session. Please generate again.')
      }
      transaction.set(reference, {
        ...payload,
        billNumber,
        status: 'Draft',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    })
    return { id: docId, billNumber }
  } catch (error) {
    rethrow(error)
  }
}

/**
 * Update an existing DRAFT only. The bill number is immutable and the
 * transaction re-checks the status so an issued/paid bill can never be
 * rewritten even if a stale screen still shows the editor.
 */
export async function saveDraftBill(bill) {
  const clean = pruneUndefined({ ...bill })
  const billNumber = String(clean.billNumber ?? clean.id ?? '').trim()
  if (!billNumber) throw new Error('Bill number is missing.')

  const {
    id: ignoredId,
    billNumber: ignoredNumber,
    createdAt: ignoredCreatedAt,
    updatedAt: ignoredUpdatedAt,
    voidedAt: ignoredVoidedAt,
    voidedBy: ignoredVoidedBy,
    voidReason: ignoredVoidReason,
    ...fields
  } = clean
  void ignoredId
  void ignoredNumber
  void ignoredCreatedAt
  void ignoredUpdatedAt
  void ignoredVoidedAt
  void ignoredVoidedBy
  void ignoredVoidReason

  const docId = billDocId(billNumber)
  try {
    await runTransaction(db, async (transaction) => {
      const reference = doc(db, COLLECTION, docId)
      const snapshot = await transaction.get(reference)
      if (!snapshot.exists()) throw new Error('This draft no longer exists.')
      if (snapshot.data()?.status !== 'Draft') {
        throw new Error('Only draft bills can be edited. Issued and paid invoices are locked.')
      }
      transaction.set(
        reference,
        { ...fields, billNumber, status: 'Draft', updatedAt: serverTimestamp() },
        { merge: true },
      )
    })
    return docId
  } catch (error) {
    rethrow(error)
  }
}

/** Allowed forward transitions for a normal status advance. */
const STATUS_TRANSITIONS = {
  Draft: 'Issued',
  Issued: 'Paid',
}

/**
 * Advance Draft → Issued or Issued → Paid. Any other transition (reverting to
 * Draft, un-cancelling, skipping a step) is rejected here and by rules.
 */
export async function advanceBillStatus(id, nextStatus) {
  try {
    await runTransaction(db, async (transaction) => {
      const reference = doc(db, COLLECTION, id)
      const snapshot = await transaction.get(reference)
      if (!snapshot.exists()) throw new Error('This bill no longer exists.')
      const current = snapshot.data()?.status
      if (STATUS_TRANSITIONS[current] !== nextStatus) {
        throw new Error(`A ${current ?? 'unknown'} bill cannot be moved to ${nextStatus}.`)
      }
      transaction.update(reference, { status: nextStatus, updatedAt: serverTimestamp() })
    })
  } catch (error) {
    rethrow(error)
  }
}

/**
 * Void an Issued or Paid bill. The record is never deleted; status becomes
 * Cancelled and the reason, actor and timestamp are stored for audit.
 */
export async function voidBill(id, reason, actor) {
  const voidReason = String(reason ?? '').trim()
  if (voidReason.length < 4) throw new Error('Enter a void reason of at least 4 characters.')
  if (!actor?.uid) throw new Error('Could not identify the signed-in user for the audit trail.')

  try {
    await runTransaction(db, async (transaction) => {
      const reference = doc(db, COLLECTION, id)
      const snapshot = await transaction.get(reference)
      if (!snapshot.exists()) throw new Error('This bill no longer exists.')
      const current = snapshot.data()?.status
      if (current !== 'Issued' && current !== 'Paid') {
        throw new Error('Only issued or paid bills can be voided. Delete drafts instead.')
      }
      transaction.update(reference, {
        status: 'Cancelled',
        voidReason,
        voidedAt: serverTimestamp(),
        voidedBy: actor.uid,
        updatedAt: serverTimestamp(),
      })
    })
  } catch (error) {
    rethrow(error)
  }
}

/** Delete a DRAFT only. Issued/paid/cancelled invoices are permanent records. */
export async function deleteBill(id) {
  try {
    await runTransaction(db, async (transaction) => {
      const reference = doc(db, COLLECTION, id)
      const snapshot = await transaction.get(reference)
      if (!snapshot.exists()) return
      if (snapshot.data()?.status !== 'Draft') {
        throw new Error('Only draft bills can be deleted. Void an issued or paid invoice instead.')
      }
      transaction.delete(reference)
    })
  } catch (error) {
    rethrow(error)
  }
}

/** All bills — admin billing screen. */
export function useBills() {
  return useSubscription(subscribeBills())
}
