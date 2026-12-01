import { useEffect, useId, useRef, useState } from 'react'
import { soundEngine } from '../utils/soundEngine'
import { CelebrationCanvas } from './CelebrationCanvas'
import { GiftModal } from './GiftModal'
import { InteractiveCake } from './InteractiveCake'
import { PandaSvg } from './PandaSvg'
import { PenguinSvg } from './PenguinSvg'
import '../styles/celebration.css'

interface BirthdayCelebrationProps {
  name: string
  day: number
  autoStartMusic: boolean
  onReplayMagic: () => void
  onStartOver: () => void
}

export function BirthdayCelebration({
  name,
  day,
  autoStartMusic,
  onReplayMagic,
  onStartOver,
}: BirthdayCelebrationProps) {
  const [candlesBlown, setCandlesBlown] = useState(false)
  const [megaBurstKey, setMegaBurstKey] = useState(0)
  const [giftOpened, setGiftOpened] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [copiedLink, setCopiedLink] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const copyTimerRef = useRef<number | null>(null)
  const autoStartMusicRef = useRef(autoStartMusic)
  const uid = useId()

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    if (autoStartMusicRef.current) {
      soundEngine.startBirthdayMelody()
    }
    return () => {
      soundEngine.stopBirthdayMelody()
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleBlowCandles = () => {
    setCandlesBlown(true)
    setMegaBurstKey((prev) => prev + 1)
    if (!soundEngine.isMelodyActive()) {
      soundEngine.startBirthdayMelody()
    }
  }

  const handleRelightCandles = () => {
    setCandlesBlown(false)
  }

  const handleOpenGift = () => {
    soundEngine.unlock()
    soundEngine.playGiftOpen()
    if (!soundEngine.isMelodyActive()) {
      soundEngine.startBirthdayMelody()
    }
    setGiftOpened(true)
    setModalOpen(true)
  }

  const handleCopyShareLink = async () => {
    soundEngine.unlock()
    soundEngine.playUiTap()
    const url = new URL(window.location.href)
    url.searchParams.set('name', name)
    url.searchParams.set('day', String(day))
    const shareUrl = url.toString()

    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current)
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopiedLink(true)
    } catch {
      window.history.replaceState(null, '', shareUrl)
      setCopiedLink(true)
    }

    copyTimerRef.current = window.setTimeout(() => {
      setCopiedLink(false)
      copyTimerRef.current = null
    }, 2400)
  }

  const heroWords = ['Happy', 'Birthday', `${name}!`]

  return (
    <>
      <CelebrationCanvas megaBurstKey={megaBurstKey} />

      <section className="celebration-stage stage-enter" aria-labelledby={`hero-title-${uid}`}>
        <header className="celebration-hero">
          <div className="hero-date-badge">
            <span aria-hidden="true">🎉</span>
            <span>November {day} • Locked &amp; Magical</span>
            <span aria-hidden="true">✨</span>
          </div>

          <h1
            id={`hero-title-${uid}`}
            ref={headingRef}
            tabIndex={-1}
            className="hero-headline"
          >
            {heroWords.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className={`hero-word ${index === 2 ? 'hero-word--name' : ''}`}
                style={{ '--word-index': index } as React.CSSProperties}
              >
                {word}
              </span>
            ))}
          </h1>

          <p className="hero-subtitle">
            Panda &amp; Penguin threw confetti across the autumn sky just for {name}.
            Blow out the candles and unwrap your birthday surprise below!
          </p>
        </header>

        <div className="celebration-grid">
          <InteractiveCake
            name={name}
            candlesBlown={candlesBlown}
            onBlowCandles={handleBlowCandles}
            onRelightCandles={handleRelightCandles}
          />

          <article className="glass-card celebration-card" aria-labelledby={`gift-title-${uid}`}>
            <div>
              <span className="card-kicker">🎁 Panda &amp; Penguin Surprise</span>
              <h2 id={`gift-title-${uid}`} className="card-heading">
                {giftOpened ? `Card Unlocked for ${name}!` : 'Open Your Birthday Gift'}
              </h2>
            </div>

            <div className="gift-stage-trio">
              <div className="gift-char" aria-hidden="true">
                <PandaSvg mood={giftOpened ? 'celebrating' : 'cheering'} />
              </div>

              <button
                type="button"
                className={`gift-box-btn ${giftOpened ? 'gift-box-btn--opened' : ''}`}
                onClick={handleOpenGift}
                aria-label={`Open Panda and Penguin birthday gift box for ${name}`}
              >
                <svg viewBox="0 0 140 140" className="gift-box-svg" aria-hidden="true" fill="none">
                  <defs>
                    <linearGradient id={`box-body-${uid}`} x1="25" y1="54" x2="115" y2="126" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#FF85B3" />
                      <stop offset="100%" stopColor="#DB2777" />
                    </linearGradient>
                    <linearGradient id={`box-lid-${uid}`} x1="18" y1="34" x2="122" y2="60" gradientUnits="userSpaceOnUse">
                      <stop offset="0%" stopColor="#F472B6" />
                      <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                  </defs>

                  <ellipse cx="70" cy="126" rx="44" ry="8" fill="#020617" opacity="0.35" />

                  {/* Gift Box Base */}
                  <rect x="26" y="56" width="88" height="68" rx="12" fill={`url(#box-body-${uid})`} />
                  <rect x="61" y="56" width="18" height="68" fill="#FCD34D" />
                  <rect x="26" y="83" width="88" height="12" fill="#FCD34D" opacity="0.92" />

                  {/* Animated Lid + Bow */}
                  <g className="gift-lid">
                    <rect x="19" y="38" width="102" height="22" rx="8" fill={`url(#box-lid-${uid})`} />
                    <rect x="61" y="38" width="18" height="22" fill="#FDE047" />
                    {/* Bow Loops */}
                    <path
                      d="M70 38C56 18 35 22 42 35C46 42 62 39 70 38Z"
                      fill="#FCD34D"
                      stroke="#FFFBF7"
                      strokeWidth="1.5"
                    />
                    <path
                      d="M70 38C84 18 105 22 98 35C94 42 78 39 70 38Z"
                      fill="#FCD34D"
                      stroke="#FFFBF7"
                      strokeWidth="1.5"
                    />
                    <circle cx="70" cy="37" r="6.5" fill="#FFFBF7" />
                  </g>

                  {/* Sparkles */}
                  <path d="M18 24L20 29L25 31L20 33L18 38L16 33L11 31L16 29Z" fill="#FCD34D" />
                  <path d="M122 20L124 25L129 27L124 29L122 34L120 29L115 27L120 25Z" fill="#93C5FD" />
                </svg>
              </button>

              <div className="gift-char" aria-hidden="true">
                <PenguinSvg mood={giftOpened ? 'celebrating' : 'cheering'} />
              </div>
            </div>

            <p className="card-desc">
              {giftOpened
                ? `Tap anytime to re-read ${name}’s heartfelt birthday wish card.`
                : 'Panda & Penguin wrapped a special letter inside—tap the glowing gift box!'}
            </p>

            <button type="button" className="btn-primary" onClick={handleOpenGift}>
              {giftOpened ? 'Read Birthday Card Again 💌' : 'Open Gift Box 🎁'}
            </button>
          </article>
        </div>

        <div className="celebration-actions">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              soundEngine.unlock()
              soundEngine.playUiTap()
              soundEngine.stopBirthdayMelody()
              onReplayMagic()
            }}
          >
            <span>Replay Magic</span>
            <span aria-hidden="true">↺</span>
          </button>

          <button type="button" className="btn-secondary" onClick={handleCopyShareLink}>
            <span>{copiedLink ? 'Shareable Link Copied! ✓' : 'Copy Shareable Link'}</span>
            {copiedLink ? null : <span aria-hidden="true">🔗</span>}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              soundEngine.unlock()
              soundEngine.playUiTap()
              soundEngine.stopBirthdayMelody()
              onStartOver()
            }}
          >
            <span>New Name / Date</span>
            <span aria-hidden="true">✏️</span>
          </button>
        </div>
      </section>

      <GiftModal
        open={modalOpen}
        name={name}
        day={day}
        onClose={() => setModalOpen(false)}
      />
    </>
  )
}
