import { useEffect, useRef } from 'react'
import { img } from '../../data/images'

export default function DestinationHero({
  image = img.teaEstate,
  heading = 'EXPLORE SOUTH INDIA',
  supportingText = 'Discover beautiful destinations, unforgettable experiences, and journeys designed around you.',
  scrollIndicator = true,
}) {
  const heroRef = useRef(null)

  useEffect(() => {
    // Add active class after mount for fade-in effect
    const timer = setTimeout(() => {
      if (heroRef.current) {
        const textElement = heroRef.current.querySelector('.cinematic-hero__text')
        if (textElement) {
          textElement.classList.add('cinematic-hero__text--active')
        }
      }
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  return (
    <section
      ref={heroRef}
      className="cinematic-hero"
      style={{ minHeight: '60vh' }}
      role="region"
      aria-label="Destination Hero"
    >
      <div className="cinematic-hero__bg" aria-hidden="true">
        <div className="cinematic-hero__slide cinematic-hero__slide--active">
          <img src={image} alt="" className="cinematic-hero__img" />
        </div>
      </div>

      <span className="cinematic-hero__scrim" aria-hidden="true" style={{ background: 'rgba(0,0,0,0.45)' }} />

      <div className="cinematic-hero__content">
        <div className="cinematic-hero__text">
          <h1 className="cinematic-hero__heading">
            <span className="cinematic-hero__brand" style={{ fontSize: 'clamp(2rem, 5vw, 4rem)' }}>
              {heading}
            </span>
          </h1>

          <div className="cinematic-hero__divider" style={{ margin: '1rem auto' }}></div>

          <p className="cinematic-hero__body" style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)' }}>
            {supportingText}
          </p>
        </div>
      </div>

      {scrollIndicator && (
        <div className="cinematic-hero__scroll" aria-hidden="true">
          <span className="cinematic-hero__scroll-text">Scroll to explore</span>
          <svg className="cinematic-hero__scroll-icon" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M7 1v12M3 9l4 4 4-4" />
          </svg>
        </div>
      )}
    </section>
  )
}
