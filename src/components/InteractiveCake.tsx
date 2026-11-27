import { useId } from 'react'
import { soundEngine } from '../utils/soundEngine'

interface InteractiveCakeProps {
  name: string
  candlesBlown: boolean
  onBlowCandles: () => void
  onRelightCandles: () => void
}

const CANDLES = [
  { x: 102, color: '#FF85B3', delayClass: '' },
  { x: 140, color: '#93C5FD', delayClass: 'cake-flame--delay-1' },
  { x: 178, color: '#6EE7B7', delayClass: 'cake-flame--delay-2' },
] as const

export function InteractiveCake({
  name,
  candlesBlown,
  onBlowCandles,
  onRelightCandles,
}: InteractiveCakeProps) {
  const uid = useId()
  const bannerLabel = name.length > 14 ? `${name.slice(0, 13)}…` : name

  const handleToggleCandles = () => {
    soundEngine.unlock()
    if (!candlesBlown) {
      soundEngine.playCandleBlow()
      onBlowCandles()
    } else {
      soundEngine.playUiTap()
      onRelightCandles()
    }
  }

  return (
    <article className="glass-card celebration-card" aria-labelledby={`cake-title-${uid}`}>
      <div>
        <span className="card-kicker">🎂 Make a Birthday Wish</span>
        <h2 id={`cake-title-${uid}`} className="card-heading">
          {candlesBlown ? `Wish Sent for ${name}!` : `Blow Out ${name}’s Candles`}
        </h2>
      </div>

      <button
        type="button"
        className="cake-trigger"
        onClick={handleToggleCandles}
        aria-label={
          candlesBlown
            ? `Relight the birthday candles on ${name}'s cake`
            : `Blow out the birthday candles on ${name}'s cake`
        }
      >
        <svg viewBox="0 0 280 245" className="cake-svg" aria-hidden="true" fill="none">
          <defs>
            <linearGradient id={`plate-${uid}`} x1="40" y1="205" x2="240" y2="225" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#FDE68A" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id={`tier1-${uid}`} x1="55" y1="138" x2="225" y2="205" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF85B3" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
            <linearGradient id={`tier2-${uid}`} x1="78" y1="90" x2="202" y2="142" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C4B5FD" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <radialGradient id={`halo-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#FB923C" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Golden Cake Stand */}
          <ellipse cx="140" cy="228" rx="46" ry="9" fill="#B45309" opacity="0.55" />
          <path d="M122 210H158L165 227H115L122 210Z" fill="#D97706" />
          <ellipse cx="140" cy="206" rx="102" ry="15" fill={`url(#plate-${uid})`} />
          <ellipse cx="140" cy="204" rx="92" ry="10" fill="#FFFBF7" opacity="0.35" />

          {/* Bottom Tier */}
          <rect x="56" y="138" width="168" height="66" rx="18" fill={`url(#tier1-${uid})`} />
          {/* Cream Frosting Drip */}
          <path
            d="M56 150C56 141 64 136 74 136H206C216 136 224 141 224 150V159C217 166 208 166 202 158C196 150 187 169 178 168C169 167 166 154 156 157C146 160 144 172 135 170C126 168 124 155 113 158C102 161 100 171 91 168C82 165 81 154 71 157C63 159 56 161 56 150Z"
            fill="#FFFBF7"
          />

          {/* Personalized Cake Banner */}
          <rect x="84" y="169" width="112" height="24" rx="12" fill="#FFFBF7" opacity="0.94" />
          <text
            x="140"
            y="185"
            textAnchor="middle"
            fill="#831843"
            fontFamily="Fredoka, Baloo 2, sans-serif"
            fontSize={bannerLabel.length > 10 ? 11.2 : 13.5}
            fontWeight="700"
          >
            {bannerLabel}
          </text>

          {/* Top Tier */}
          <rect x="78" y="92" width="124" height="50" rx="16" fill={`url(#tier2-${uid})`} />
          <path
            d="M78 102C78 94 86 90 95 90H185C194 90 202 94 202 102V110C196 116 188 115 182 109C176 103 168 119 159 117C150 115 148 106 139 109C130 112 127 120 118 117C109 114 107 106 98 109C90 112 83 114 78 102Z"
            fill="#FFFBF7"
          />

          {/* Decorative Sprinkles */}
          <circle cx="96" cy="99" r="2.6" fill="#FF85B3" />
          <circle cx="116" cy="98" r="2.6" fill="#FCD34D" />
          <circle cx="139" cy="100" r="2.6" fill="#6EE7B7" />
          <circle cx="164" cy="97" r="2.6" fill="#FF85B3" />
          <circle cx="184" cy="100" r="2.6" fill="#FCD34D" />

          {/* Candles, Flames, and Smoke Puffs */}
          {CANDLES.map((candle) => (
            <g key={candle.x}>
              <rect
                x={candle.x - 5.5}
                y="54"
                width="11"
                height="38"
                rx="4.5"
                fill={candle.color}
                stroke="#FFFBF7"
                strokeWidth="1.2"
              />
              <path
                d={`M${candle.x - 5} 65L${candle.x + 5} 61M${candle.x - 5} 77L${candle.x + 5} 73`}
                stroke="#FFFBF7"
                strokeWidth="2"
                opacity="0.7"
              />
              <line
                x1={candle.x}
                y1="54"
                x2={candle.x}
                y2="46"
                stroke="#1E293B"
                strokeWidth="2"
                strokeLinecap="round"
              />

              {!candlesBlown ? (
                <g>
                  <circle
                    className="cake-flame-glow"
                    cx={candle.x}
                    cy="34"
                    r="16"
                    fill={`url(#halo-${uid})`}
                  />
                  <g className={`cake-flame ${candle.delayClass}`}>
                    <path
                      d={`M${candle.x} 19C${candle.x + 8} 29 ${candle.x + 7} 43 ${candle.x} 45C${candle.x - 7} 43 ${candle.x - 8} 29 ${candle.x} 19Z`}
                      fill="#FB923C"
                    />
                    <path
                      d={`M${candle.x} 25C${candle.x + 4.5} 31 ${candle.x + 4} 41 ${candle.x} 43C${candle.x - 4} 41 ${candle.x - 4.5} 31 ${candle.x} 25Z`}
                      fill="#FEF08A"
                    />
                  </g>
                </g>
              ) : (
                <g className="cake-smoke">
                  <circle cx={candle.x - 2} cy="40" r="3.5" fill="#E2E8F0" opacity="0.65" />
                  <circle cx={candle.x + 3} cy="32" r="4.8" fill="#CBD5E1" opacity="0.52" />
                  <circle cx={candle.x - 1} cy="22" r="6" fill="#94A3B8" opacity="0.35" />
                </g>
              )}
            </g>
          ))}
        </svg>
      </button>

      <div className="cake-status-msg" role="status" aria-live="polite">
        {candlesBlown
          ? '✨ Wishes floating to the stars! Fireworks triggered!'
          : 'Tap the candles or press the button below'}
      </div>

      <button type="button" className="btn-primary" onClick={handleToggleCandles}>
        {candlesBlown ? 'Relight Candles 🕯️' : 'Blow Out the Candles 🎂'}
      </button>
    </article>
  )
}
