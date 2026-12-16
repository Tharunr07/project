import { Building2, Info, Save, ShieldCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import Button from '../../components/ui/Button'
import FormInput from '../../components/ui/FormInput'
import { useToast } from '../../context/AdminToastContext'
import { isValidGstin, normaliseGstin } from '../../data/company'
import {
  saveCompanyGstin,
  useCompanyProfile,
} from '../../firebase/collections/company'

/**
 * Company Settings — admin-only.
 *
 * Deliberately limited to the invoice identity fields the audit flagged as a
 * single-source-of-truth risk. The GSTIN saved here is used by every NEW GST
 * invoice; historical bills keep their saved `sellerGstin` snapshot and are
 * never rewritten.
 */
export default function AdminCompany() {
  const toast = useToast()
  const { gstin, profile, loading, error, reload } = useCompanyProfile()
  const [value, setValue] = useState('')
  const [fieldError, setFieldError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setValue(gstin)
    setFieldError('')
  }, [gstin])

  const save = async (event) => {
    event.preventDefault()
    const next = normaliseGstin(value)
    if (!isValidGstin(next)) {
      setFieldError('Enter a valid 15-character GSTIN, e.g. 33ABCDE1234F1Z5.')
      return
    }
    setSaving(true)
    setFieldError('')
    try {
      await saveCompanyGstin(next)
      toast('Company GSTIN saved — new GST invoices will use it.')
    } catch (err) {
      toast(err.message ?? 'Could not save the company GSTIN', 'error')
    } finally {
      setSaving(false)
    }
  }

  const lastSaved = profile?.updatedAt?.toDate?.()

  return (
    <div className="max-w-3xl space-y-5">
      <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
        <div className="flex items-start gap-4">
          <span className="grid size-11 shrink-0 place-content-center rounded-2xl bg-navy-900 text-white">
            <Building2 size={20} aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-navy-900">
              Company invoicing identity
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-navy-500">
              This GSTIN is printed as the seller GSTIN on new GST invoices and
              shown on the public website. Changing it does not alter any
              invoice already generated.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-crimson-200 bg-crimson-50 px-4 py-3 text-sm font-semibold text-crimson-700"
          >
            <span>Could not load the saved company settings.</span>
            <Button variant="outline" size="xs" onClick={reload}>
              Try again
            </Button>
          </div>
        )}

        <form onSubmit={save} className="mt-7 space-y-5">
          <FormInput
            id="company-gstin"
            label="Company GSTIN"
            required
            value={value}
            onChange={(event) => {
              setValue(event.target.value.toUpperCase())
              setFieldError('')
            }}
            placeholder="33ABCDE1234F1Z5"
            error={fieldError}
            hint="15 characters. Format is validated; the registration itself must be verified on the GST portal."
            autoComplete="off"
            spellCheck={false}
            maxLength={15}
          />

          <div className="flex items-start gap-2.5 rounded-2xl bg-sand-50 px-4 py-3 text-xs leading-relaxed text-navy-500 ring-1 ring-inset ring-sand-200">
            <Info size={15} className="mt-0.5 shrink-0 text-navy-400" aria-hidden="true" />
            <p>
              Existing bills keep the seller GSTIN, tax rate and amounts saved
              at issue time. Only invoices generated after this change use the
              new GSTIN. The fixed 18% GST calculation is unchanged.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="primary" size="sm" icon={Save} loading={saving} disabled={saving || loading}>
              {saving ? 'Saving…' : 'Save GSTIN'}
            </Button>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
              <ShieldCheck size={14} aria-hidden="true" />
              Admin-only setting · testers and staff cannot change it
            </span>
          </div>

          {lastSaved instanceof Date && !Number.isNaN(lastSaved.getTime()) && (
            <p className="text-xs text-navy-400">
              Last saved {lastSaved.toLocaleString('en-IN')}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}
