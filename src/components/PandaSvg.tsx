import { useId } from 'react'
import type { CharacterMood } from '../types/birthday'
import '../styles/characters.css'

interface PandaSvgProps {
  mood?: CharacterMood
  peek?: boolean
  className?: string
  label?: string
}

export function PandaSvg({
  mood = 'idle',
  peek = false,
  className = '',
  label,
}: PandaSvgProps) {
  const uid = useId()
  const hatGradId = `panda-hat-${uid}`
  const lensGradId = `panda-lens-${uid}`

  const isCheering = mood === 'cheering' || mood === 'celebrating'
  const isDetective = mood === 'detective'
  const isCurious = mood === 'curious'

  const groupClass = `svg-anim panda-group--${mood}`
  const leftPawClass = isCheering
    ? 'svg-anim panda-paw--cheer-left'
    : isCurious
      ? 'svg-anim panda-paw-left--curious'
      : 'svg-anim panda-paw-left--idle'
  const rightPawClass = isCheering
    ? 'svg-anim panda-paw--cheer-right'
    : isDetective
      ? 'svg-anim panda-paw-right--detective'
      : 'svg-anim panda-paw-right--idle'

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
        <linearGradient id={hatGradId} x1="65" y1="8" x2="115" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF85B3" />
          <stop offset="55%" stopColor="#F472B6" />
          <stop offset="100%" stopColor="#FCD34D" />
        </linearGradient>
        <radialGradient id={lensGradId} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.45" />
        </radialGradient>
      </defs>

      {/* Soft ground shadow when standing full-body */}
      {!peek ? (
        <ellipse cx="90" cy="176" rx="46" ry="8" fill="#020617" opacity="0.34" />
      ) : null}

      <g className={groupClass}>
        {/* Full Body (hidden/cropped naturally in peek mode) */}
        {!peek ? (
          <g>
            {/* Torso */}
            <ellipse cx="90" cy="138" rx="42" ry="34" fill="#FFFBF7" />
            {/* Dark Shoulder Band */}
            <path
              d="M52 124C56 108 72 103 90 103C108 103 124 108 128 124C121 132 108 126 90 126C72 126 59 132 52 124Z"
              fill="#1E293B"
            />
            {/* Cozy Belly Shadow */}
            <ellipse cx="90" cy="145" rx="26" ry="20" fill="#F8ECE5" />
            {/* Little Feet */}
            <ellipse cx="67" cy="168" rx="14" ry="10" fill="#1E293B" />
            <ellipse cx="113" cy="168" rx="14" ry="10" fill="#1E293B" />
            <ellipse cx="67" cy="169" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.55" />
            <ellipse cx="113" cy="169" rx="7" ry="4.5" fill="#FDA4AF" opacity="0.55" />
          </g>
        ) : null}

        {/* Left Paw */}
        <g className={leftPawClass}>
          <ellipse
            cx={isCheering ? 40 : 42}
            cy={peek ? 124 : isCheering ? 102 : 126}
            rx="13"
            ry="18"
            transform={`rotate(${isCheering ? -28 : 26} ${isCheering ? 40 : 42} ${peek ? 124 : isCheering ? 102 : 126})`}
            fill="#1E293B"
          />
          <circle
            cx={isCheering ? 37 : 38}
            cy={peek ? 117 : isCheering ? 94 : 119}
            r="4.5"
            fill="#FDA4AF"
            opacity="0.6"
          />
        </g>

        {/* Ears */}
        <circle className="svg-anim panda-ear-left" cx="50" cy="54" r="16" fill="#1E293B" />
        <circle cx="50" cy="54" r="7.5" fill="#334155" />
        <circle cx="130" cy="54" r="16" fill="#1E293B" />
        <circle cx="130" cy="54" r="7.5" fill="#334155" />

        {/* Head */}
        <ellipse cx="90" cy="84" rx="48" ry="40" fill="#FFFBF7" />
        <ellipse cx="90" cy="89" rx="44" ry="32" fill="#FFF5EE" opacity="0.45" />

        {/* Party Hat */}
        <g transform="translate(0, 1)">
          <path
            d="M71 48L90 10L109 48C101 51 79 51 71 48Z"
            fill={`url(#${hatGradId})`}
            stroke="#FFFBF7"
            strokeWidth="1.5"
          />
          <path d="M77 37L103 33" stroke="#FFFBF7" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
          <path d="M82 25L98 22" stroke="#FFFBF7" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
          <circle cx="90" cy="9" r="6" fill="#FCD34D" />
          <circle cx="88" cy="7.5" r="2" fill="#FFFBF7" opacity="0.8" />
        </g>

        {/* Eye Patches */}
        <ellipse cx="70" cy="82" rx="13" ry="15" transform="rotate(-14 70 82)" fill="#1E293B" />
        <ellipse cx="110" cy="82" rx="13" ry="15" transform="rotate(14 110 82)" fill="#1E293B" />

        {/* Blinking Eyes */}
        <g className="char-blink">
          {isCheering ? (
            <>
              <path
                d="M63 82C65.5 76 74.5 76 77 82"
                stroke="#FFFBF7"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M103 82C105.5 76 114.5 76 117 82"
                stroke="#FFFBF7"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </>
          ) : (
            <>
              <circle cx="71" cy="81" r="5.4" fill="#FFFBF7" />
              <circle cx="72" cy="81" r="3" fill="#0F172A" />
              <circle cx="73.2" cy="79.2" r="1.6" fill="#FFFFFF" />
              <circle cx="109" cy="81" r="5.4" fill="#FFFBF7" />
              <circle cx="108" cy="81" r="3" fill="#0F172A" />
              <circle cx="109.2" cy="79.2" r="1.6" fill="#FFFFFF" />
            </>
          )}
        </g>

        {/* Rosy Blush Cheeks */}
        <ellipse cx="56" cy="95" rx="8.5" ry="5" fill="#FF85B3" opacity="0.68" />
        <ellipse cx="124" cy="95" rx="8.5" ry="5" fill="#FF85B3" opacity="0.68" />

        {/* Nose & Expressive Mouth */}
        <ellipse cx="90" cy="92" rx="6.5" ry="4.5" fill="#1E293B" />
        <ellipse cx="88.5" cy="90.8" rx="2" ry="1" fill="#64748B" />

        {isCheering ? (
          <path
            d="M81 98C83 107 97 107 99 98Z"
            fill="#FB7185"
            stroke="#1E293B"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
        ) : isCurious || isDetective ? (
          <path
            d="M84 99C87 103 93 103 96 99"
            stroke="#1E293B"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M82 98.5C85 103.5 90 101.5 90 98.5C90 101.5 95 103.5 98 98.5"
            stroke="#1E293B"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Right Paw (with Detective Magnifier when searching) */}
        <g className={rightPawClass}>
          <ellipse
            cx={isCheering ? 140 : 138}
            cy={peek ? 124 : isCheering ? 102 : 126}
            rx="13"
            ry="18"
            transform={`rotate(${isCheering ? 28 : -26} ${isCheering ? 140 : 138} ${peek ? 124 : isCheering ? 102 : 126})`}
            fill="#1E293B"
          />
          <circle
            cx={isCheering ? 143 : 142}
            cy={peek ? 117 : isCheering ? 94 : 119}
            r="4.5"
            fill="#FDA4AF"
            opacity="0.6"
          />
          {isDetective ? (
            <g transform="translate(132, 82) rotate(12)">
              <rect x="6" y="25" width="6" height="19" rx="3" fill="#F59E0B" />
              <circle
                cx="9"
                cy="14"
                r="14"
                fill={`url(#${lensGradId})`}
                stroke="#FCD34D"
                strokeWidth="4"
              />
              <path d="M4 9C6 6 10 5 13 6" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </g>
          ) : null}
        </g>

        {/* Celebration Sparkles */}
        {isCheering ? (
          <g className="char-sparkle">
            <path
              d="M28 42L31 49L38 52L31 55L28 62L25 55L18 52L25 49Z"
              fill="#FCD34D"
            />
            <path
              d="M153 38L155.5 43.5L161 46L155.5 48.5L153 54L150.5 48.5L145 46L150.5 43.5Z"
              fill="#FF85B3"
            />
          </g>
        ) : null}
      </g>
    </svg>
  )
}
