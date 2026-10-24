import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useMemo } from 'react'
import SmartImage from '../ui/SmartImage'
import Button from '../ui/Button'
import { destinations as staticDestinations } from '../../data/destinations'
import { usePublishedDestinations } from '../../firebase/collections/destinations'
import { img } from '../../data/images'

const VISITED = [
  { id: 'ooty', name: 'Ooty', state: 'Tamil Nadu', description: 'Tea gardens, misty hills and pleasant weather.' },
  { id: 'kodaikanal', name: 'Kodaikanal', state: 'Tamil Nadu', description: 'Serene lakes, pine forests and scenic viewpoints.' },
  { id: 'coorg', name: 'Coorg', state: 'Karnataka', description: 'Lush coffee estates, waterfalls and natural beauty.' },
  { id: 'munnar', name: 'Munnar', state: 'Kerala', description: 'Verdant tea plantations and breathtaking valleys.' },
  { id: 'pondicherry', name: 'Pondicherry', state: 'Puducherry', description: 'French charm, serene beaches and vibrant culture.' },
  { id: 'kerala', name: 'Kerala Backwaters', state: 'Kerala', description: 'Tranquil waterways, palm groves and unforgettable experiences.' },
]

const FALLBACK_IMAGES = {
  ooty: img.hillRailway,
  kodaikanal: img.heroMist,
  coorg: img.forestPath,
  munnar: img.teaEstate,
  pondicherry: img.aerialCoast,
  kerala: img.backwaters,
}

const DEFAULT_STATS = [
  { value: '10K+', label: 'Happy Travellers' },
  { value: '4.8/5', label: 'Traveller Rating' },
  { value: '6', label: 'Top Destinations' },
]

export default function MostVisitedDestinations({
  stats = DEFAULT_STATS,
  eyebrow = 'FEATURED DESTINATIONS',
  title = 'Most Visited Places',
  highlight = 'Places',
  description = 'From misty hill stations to serene backwaters, explore the most loved destinations in South India that our travellers keep coming back to.',
  ctaLabel = 'Explore Destinations',
  ctaTo = '/destinations',
}) {
  const { data: published } = usePublishedDestinations()
  const pool = Array.isArray(published) && published.length > 0 ? published : staticDestinations

  const cards = useMemo(
    () =>
      VISITED.map((item, index) => {
        const dest = pool.find((d) => d && d.id === item.id)
        return {
          ...item,
          number: String(index + 1).padStart(2, '0'),
          name: dest?.name || item.name,
          state: dest?.state || item.state,
          image: dest?.cardImage || dest?.heroImage || FALLBACK_IMAGES[item.id] || '',
          href: dest ? `/destinations/${dest.id}` : null,
        }
      }),
    [pool],
  )

  return (
    <section className="relative overflow-hidden bg-ink-950 py-16 sm:py-20 lg:py-24">
      <div className="absolute inset-0 -z-10">
        <SmartImage
          src={img.teaEstate}
          alt=""
          className="h-full w-full"
          imgClassName="object-cover opacity-25"
        />
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-linear-to-b from-ink-950/70 via-ink-950/80 to-ink-950"
        />
      </div>

      <div className="shell">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12 items-start">
          <div className="lg:col-span-4 flex flex-col">
            <p className="mb-2 text-[0.6875rem] font-semibold tracking-[0.22em] uppercase text-brand-500">
              {eyebrow}
            </p>
            <h2 className="font-display text-3xl font-bold text-bone-100 sm:text-4xl lg:text-[2.25rem] leading-tight">
              {title.replace(highlight, '').trim()}{' '}
              <span className="text-gold-400">{highlight}</span>
            </h2>
            <span
              aria-hidden="true"
              className="mt-4 block h-px w-16 bg-gold-400/40"
            />
            <p className="mt-5 max-w-md text-sm sm:text-base leading-relaxed text-bone-300/70">
              {description}
            </p>

            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {stats.map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <span className="font-display text-xl font-bold text-bone-100 sm:text-2xl">
                    {stat.value}
                  </span>
                  <span className="mt-1 text-[0.625rem] tracking-wider uppercase text-bone-300/50">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Button to={ctaTo} variant="gold" size="md" iconRight={ArrowRight}>
                {ctaLabel}
              </Button>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => {
                const inner = (
                  <>
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <SmartImage
                        src={card.image}
                        alt={`${card.name}, ${card.state}`}
                        className="h-full w-full"
                        imgClassName="transition-transform duration-700 ease-out group-hover:scale-110"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-linear-to-t from-ink-950/85 via-ink-950/25 to-transparent"
                      />
                      <span className="absolute top-3 left-3 inline-flex h-8 min-w-8 items-center justify-center rounded-full bg-ink-950/70 px-2.5 text-xs font-bold text-gold-300 ring-1 ring-inset ring-white/20 backdrop-blur-sm">
                        {card.number}
                      </span>
                      <span className="absolute bottom-3 right-3 grid size-9 place-content-center rounded-full bg-white/15 text-white ring-1 ring-inset ring-white/25 backdrop-blur-sm transition-all duration-300 group-hover:bg-gold-400 group-hover:text-ink-950">
                        <ArrowRight size={16} strokeWidth={2.4} aria-hidden="true" />
                      </span>
                      <div className="absolute bottom-3 left-3 pr-14">
                        <h3 className="font-display text-lg font-bold text-white drop-shadow-lg leading-tight">
                          {card.name}
                        </h3>
                        <p className="mt-0.5 text-[0.6875rem] font-semibold tracking-wide text-gold-300">
                          {card.state}
                        </p>
                      </div>
                    </div>
                    <div className="p-4">
                      <p className="line-clamp-2 text-sm leading-relaxed text-bone-300/70">
                        {card.description}
                      </p>
                    </div>
                  </>
                )

                const className =
                  'group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition-all duration-500 hover:-translate-y-1 hover:border-gold-400/30 hover:bg-white/8'

                if (card.href) {
                  return (
                    <Link key={card.id} to={card.href} className={className}>
                      {inner}
                    </Link>
                  )
                }
                return (
                  <article key={card.id} className={className}>
                    {inner}
                  </article>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}