import { Link } from 'react-router-dom'
import { company } from '../../data/company'

/**
 * Avengers Holidays wordmark. The mark is rendered from the company logo image
 * (/websitelogo.png) so it stays consistent across the site; object-fit: contain
 * preserves its aspect ratio at every size.
 */

const SIZES = {
  sm: { box: 32, title: 'text-[0.9375rem]', sub: 'text-[0.5rem]' },
  md: { box: 40, title: 'text-lg', sub: 'text-[0.5625rem]' },
  lg: { box: 56, title: 'text-[1.375rem]', sub: 'text-[0.625rem]' },
}

export function LogoMark({ size = 40, className = '' }) {
  return (
    <img
      src="/websitelogo.png"
      alt={`${company.name} logo`}
      width={size}
      height={size}
      className={className}
      style={{ height: size, width: 'auto', objectFit: 'contain' }}
      loading="eager"
      decoding="async"
    />
  )
}

export default function Logo({
  size = 'md',
  tone = 'dark',
  showTagline = true,
  showName = true,
  to = '/',
  className = '',
}) {
  const config = SIZES[size] ?? SIZES.md
  const markColor = tone === 'light' ? 'text-white' : 'text-crimson-600'
  const titleColor = tone === 'light' ? 'text-white' : 'text-navy-900'
  const subColor = tone === 'light' ? 'text-white/60' : 'text-navy-400'

  const inner = (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark size={config.box} className={markColor} />
      {showName && (
        <span className="flex flex-col leading-none">
          <span
            className={`font-display font-extrabold tracking-tight ${config.title} ${titleColor}`}
          >
            Avengers<span className="text-crimson-500"> Holidays</span>
          </span>
          {showTagline && (
            <span
              className={`mt-1 font-semibold tracking-[0.22em] uppercase ${config.sub} ${subColor}`}
            >
              South India Specialists
            </span>
          )}
        </span>
      )}
    </span>
  )

  if (!to) return inner

  return (
    <Link to={to} aria-label={`${company.name} — home`} className="shrink-0">
      {inner}
    </Link>
  )
}
