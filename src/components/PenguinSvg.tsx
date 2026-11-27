import { useId } from 'react'
import type { CharacterMood } from '../types/birthday'
import '../styles/characters.css'

interface PenguinSvgProps {
  mood?: CharacterMood
  peek?: boolean
  className?: string
  label?: string
}

export function PenguinSvg({
  mood = 'idle',
  peek = false,
  className = '',
  label,
}: PenguinSvgProps) {
  const uid = useId()
  const hatGradId = `penguin-hat-${uid}`
  const bodyGradId = `penguin-body-${uid}`

  const isCheering = mood === 'cheering' || mood === 'celebrating'
  const isDetective = mood === 'detective'

  const groupClass = `svg-anim penguin-group--${mood}`
  const leftFlipperClass = isCheering
    ? 'svg-anim penguin-flipper--cheer-left'
    : isDetective
      ? 'svg-anim penguin-flipper-left--detective'
      : 'svg-anim penguin-flipper-left--idle'
  const rightFlipperClass = isCheering
    ? 'svg-anim penguin-flipper--cheer-right'
    : 'svg-anim penguin-flipper-right--idle'

  return (
    <svg
      viewBox={peek ? '0 0 180 148' : '0 0 180 188'}
      className={`character-svg ${peek ? 'character-svg--peek' : ''} ${className}`.trim()}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      fill="none"
    >
      {label ? <title>{label}</title> : null}
      <defs>
        <linearGradient id={hatGradId} x1="70" y1="8" x2="112" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="55%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
        <linearGradient id={bodyGradId} x1="90" y1="42" x2="90" y2="170" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="100%" stopColor="#1E293B" />
        </linearGradient>
      </defs>

      {!peek ? (
        <ellipse cx="90" cy="176" rx="44" ry="8" fill="#020617" opacity="0.34" />
      ) : null}

      <g className={groupClass}>
        {/* Cute Orange Feet */}
        {!peek ? (
          <g>
            <ellipse cx="70" cy="168" rx="15" ry="7.5" fill="#F59E0B" />
            <ellipse cx="110" cy="168" rx="15" ry="7.5" fill="#F59E0B" />
          </g>
        ) : null}

        {/* Left Flipper */}
        <g className={leftFlipperClass}>
          <ellipse
            cx={isCheering ? 38 : 42}
            cy={peek ? 122 : isCheering ? 104 : 124}
            rx="12"
            ry="24"
            transform={`rotate(${isCheering ? -36 : 24} ${isCheering ? 38 : 42} ${peek ? 122 : isCheering ? 104 : 124})`}
            fill="#1E293B"
          />
          {isDetective ? (
            <g transform="translate(22, 86) rotate(-18)">
              <rect x="6" y="18" width="5.5" height="17" rx="2.75" fill="#F59E0B" />
              <circle cx="9" cy="10" r="12" fill="#BAE6FD" fillOpacity="0.65" stroke="#FCD34D" strokeWidth="3.5" />
            </g>
          ) : null}
        </g>

        {/* Right Flipper */}
        <g className={rightFlipperClass}>
          <ellipse
            cx={isCheering ? 142 : 138}
            cy={peek ? 122 : isCheering ? 104 : 124}
            rx="12"
            ry="24"
            transform={`rotate(${isCheering ? 36 : -24} ${isCheering ? 142 : 138} ${peek ? 122 : isCheering ? 104 : 124})`}
            fill="#1E293B"
          />
        </g>

        {/* Plump Penguin Body & Head */}
        <path
          d={
            peek
              ? 'M45 96C45 62 64 42 90 42C116 42 135 62 135 96C135 124 128 144 90 144C52 144 45 124 45 96Z'
              : 'M43 116C43 66 62 42 90 42C118 42 137 66 137 116C137 152 118 168 90 168C62 168 43 152 43 116Z'
          }
          fill={`url(#${bodyGradId})`}
        />

        {/* Snowy Cream Heart-shaped Face & Belly */}
        <path
          d={
            peek
              ? 'M56 96C56 76 66 64 78 64C84 64 88 68 90 73C92 68 96 64 102 64C114 64 124 76 124 96C124 122 110 138 90 138C70 138 56 122 56 96Z'
              : 'M55 114C55 76 66 64 78 64C84 64 88 68 90 73C92 68 96 64 102 64C114 64 125 76 125 114C125 144 111 160 90 160C69 160 55 144 55 114Z'
          }
          fill="#FFFBF7"
        />

        {/* Cute Tuft & Party Hat */}
        <g transform="translate(0, 1)">
          <path
            d="M72 47L90 10L108 47C100 50 80 50 72 47Z"
            fill={`url(#${hatGradId})`}
            stroke="#FFFBF7"
            strokeWidth="1.5"
          />
          <circle cx="84" cy="37" r="2.6" fill="#FFFBF7" opacity="0.85" />
          <circle cx="96" cy="35" r="2.6" fill="#FCD34D" opacity="0.9" />
          <circle cx="90" cy="24" r="2.4" fill="#FFFBF7" opacity="0.85" />
          <circle cx="90" cy="9" r="5.8" fill="#FF85B3" />
        </g>

        {/* Blinking Eyes */}
        <g className="char-blink char-blink--delayed">
          {isCheering ? (
            <>
              <path
                d="M65 84C67.5 78 75.5 78 78 84"
                stroke="#0F172A"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M102 84C104.5 78 112.5 78 115 84"
                stroke="#0F172A"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="72" cy="83" r="5.6" fill="#0F172A" />
              <circle cx="73.8" cy="80.8" r="2" fill="#FFFFFF" />
              <circle cx="70.5" cy="85" r="1" fill="#FFFFFF" opacity="0.7" />
              <circle cx="108" cy="83" r="5.6" fill="#0F172A" />
              <circle cx="106.2" cy="80.8" r="2" fill="#FFFFFF" />
              <circle cx="109.5" cy="85" r="1" fill="#FFFFFF" opacity="0.7" />
            </>
          )}
        </g>

        {/* Detective Monocle Rim */}
        {isDetective ? (
          <g>
            <circle cx="72" cy="83" r="9.5" stroke="#FCD34D" strokeWidth="2.2" fill="#93C5FD" fillOpacity="0.16" />
            <path d="M62.5 85L57 104" stroke="#FCD34D" strokeWidth="1.5" strokeDasharray="2 2" />
          </g>
        ) : null}

        {/* Blush Cheeks */}
        <ellipse cx="61" cy="94" rx="7.5" ry="4.5" fill="#FF85B3" opacity="0.65" />
        <ellipse cx="119" cy="94" rx="7.5" ry="4.5" fill="#FF85B3" opacity="0.65" />

        {/* Expressive Orange Beak */}
        {isCheering ? (
          <g>
            <path d="M81 91L90 86L99 91L90 96Z" fill="#FBBF24" />
            <path d="M83 93L90 102L97 93Z" fill="#F97316" />
          </g>
        ) : (
          <path
            d="M81 90C85 86.5 95 86.5 99 90C96 96 92 98 90 98C88 98 84 96 81 90Z"
            fill="#F59E0B"
          />
        )}

        {/* Cozy Scarf */}
        <g>
          <path
            className="svg-anim penguin-scarf-tail"
            d="M104 114L122 134L110 139L96 118Z"
            fill="#F472B6"
          />
          <rect x="56" y="106" width="68" height="14" rx="7" fill="#FF85B3" />
          <rect x="66" y="106" width="10" height="14" rx="2" fill="#93C5FD" opacity="0.85" />
          <rect x="88" y="106" width="10" height="14" rx="2" fill="#FCD34D" opacity="0.85" />
          <rect x="110" y="106" width="8" height="14" rx="2" fill="#93C5FD" opacity="0.85" />
        </g>

        {/* Celebration Sparkles */}
        {isCheering ? (
          <g className="char-sparkle">
            <path
              d="M27 40L29.5 45.5L35 48L29.5 50.5L27 56L24.5 50.5L19 48L24.5 45.5Z"
              fill="#93C5FD"
            />
            <path
              d="M151 42L154 49L161 52L154 55L151 62L148 55L141 52L148 49Z"
              fill="#FCD34D"
            />
          </g>
        ) : null}
      </g>
    </svg>
  )
}
