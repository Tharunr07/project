/**
 * Accessible on/off switch used by admin forms.
 * The visible status pill makes the current state explicit in addition to the
 * track/thumb position, and `role="switch"` gives assistive tech the same value.
 */
export default function ToggleSwitch({
  id,
  checked = false,
  onChange,
  label,
  description,
  onLabel = 'On',
  offLabel = 'Off',
  disabled = false,
  className = '',
}) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 ${className}`}>
      <div className="min-w-0">
        {label && (
          <label htmlFor={id} className="text-sm font-bold text-navy-900">
            {label}
          </label>
        )}
        {description && (
          <p className="mt-1 text-xs leading-relaxed text-navy-500">{description}</p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span
          aria-hidden="true"
          className={`font-utility rounded-full px-2.5 py-1 text-[0.625rem] font-bold tracking-[0.08em] uppercase ring-1 ring-inset ${
            checked
              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
              : 'bg-sand-100 text-navy-500 ring-sand-300'
          }`}
        >
          {checked ? onLabel : offLabel}
        </span>

        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={checked}
          disabled={disabled}
          onClick={() => onChange?.(!checked)}
          className={`inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-not-allowed disabled:opacity-50 ${
            checked ? 'bg-brand-600' : 'bg-navy-300'
          }`}
        >
          <span
            aria-hidden="true"
            className={`block size-5 rounded-full bg-white shadow-card transition-transform duration-200 ${
              checked ? 'translate-x-6' : 'translate-x-0'
            }`}
          />
        </button>
      </div>
    </div>
  )
}
