import { ArrowRight } from 'lucide-react'
import { useReveal } from '../../hooks'
import Button from '../ui/Button'

export default function PremiumCTASection({
  title = 'Planning Your Next Journey?',
  lead = 'Let Avengers Holidays turn your destination into an unforgettable experience.',
  image = '/cta-bg.png',
  className = '',
}) {
  const ref = useReveal({ threshold: 0.01 })

  return (
    <section
      className={`relative overflow-hidden bg-[#070709] py-14 sm:py-18 lg:py-24 ${className}`}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${image})` }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-r from-[#040406]/75 via-black/40 to-[#040406]/65"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-b from-[#060608]/70 via-transparent to-[#060608]/80"
      />

      <div className="shell relative z-10 flex justify-center px-4 sm:px-6">
        <div ref={ref} className="reveal w-full max-w-3xl text-center">
          <div
            className="relative overflow-hidden rounded-3xl border border-white/10 px-6 py-12 shadow-[0_16px_56px_rgba(0,0,0,0.65)] backdrop-blur-lg sm:px-12 sm:py-16 lg:px-16 lg:py-20"
            style={{
              background: 'rgba(10, 10, 10, 0.4)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-16 left-1/2 -z-10 size-64 -translate-x-1/2 rounded-full bg-crimson-500/[0.12] blur-[60px]"
            />

            <h2 className="mx-auto max-w-lg font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {title}
            </h2>

            <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-bone-200/80">
              {lead}
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:gap-4">
              <Button to="/enquire" variant="primary" size="lg">
                Enquire Now
                <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" className="ml-1 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
