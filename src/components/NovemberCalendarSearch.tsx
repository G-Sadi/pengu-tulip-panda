import { useEffect, useMemo, useRef, useState } from 'react'
import type { CharacterMood } from '../types/birthday'
import { soundEngine } from '../utils/soundEngine'
import { PandaSvg } from './PandaSvg'
import { PenguinSvg } from './PenguinSvg'
import '../styles/calendarSearch.css'

interface NovemberCalendarSearchProps {
  name: string
  targetDay: number
  onSearchComplete: () => void
}

interface HopStep {
  day: number
  delayMs: number
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const
const NOVEMBER_DAYS = Array.from({ length: 30 }, (_, i) => i + 1)

/**
 * Generates a 5.5-second suspenseful search schedule:
 * - Starts briskly across November dates
 * - Gradually slows down
 * - Dramatic 1.5s suspense slowdown before locking onto targetDay at ~5500ms
 */
function buildSearchSchedule(targetDay: number): HopStep[] {
  const hops: HopStep[] = []
  let prev = -1

  const pickRandomOther = (avoid: number[]): number => {
    const candidates = NOVEMBER_DAYS.filter((d) => !avoid.includes(d))
    return candidates[Math.floor(Math.random() * candidates.length)] ?? 1
  }

  // 18 brisk hops (~2380ms total)
  for (let i = 0; i < 18; i += 1) {
    const nextDay = pickRandomOther([prev, targetDay])
    hops.push({ day: nextDay, delayMs: 122 + Math.round((i / 17) * 20) })
    prev = nextDay
  }

  // 8 medium slowing hops (~1610ms total)
  for (let i = 0; i < 8; i += 1) {
    const nextDay = pickRandomOther([prev, targetDay])
    hops.push({ day: nextDay, delayMs: 162 + i * 11 })
    prev = nextDay
  }

  // Final 4 suspenseful hops across ~1510ms -> cumulative ~5500ms
  const suspenseDelays = [275, 340, 415, 480]
  const decoyNear =
    targetDay === 1 ? 2 : targetDay === 30 ? 29 : targetDay % 2 === 0 ? targetDay - 1 : targetDay + 1

  suspenseDelays.forEach((delayMs, idx) => {
    let day: number
    if (idx === suspenseDelays.length - 1) {
      day = decoyNear !== prev ? decoyNear : pickRandomOther([prev, targetDay])
    } else {
      day = pickRandomOther([prev, targetDay, decoyNear])
    }
    hops.push({ day, delayMs })
    prev = day
  })

  return hops
}

export function NovemberCalendarSearch({
  name,
  targetDay,
  onSearchComplete,
}: NovemberCalendarSearchProps) {
  const schedule = useMemo(() => buildSearchSchedule(targetDay), [targetDay])
  const [activeDay, setActiveDay] = useState<number>(schedule[0]?.day ?? 1)
  const [trailDays, setTrailDays] = useState<number[]>([])
  const [stepIndex, setStepIndex] = useState(0)
  const [locked, setLocked] = useState(false)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const completeCallbackRef = useRef(onSearchComplete)

  useEffect(() => {
    completeCallbackRef.current = onSearchComplete
  }, [onSearchComplete])

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    let cancelled = false
    let stepTimer: number | null = null
    let finishTimer: number | null = null

    const runStep = (idx: number) => {
      if (cancelled) return

      if (idx >= schedule.length) {
        // ~5.5 seconds reached: LOCK ONTO targetDay
        setActiveDay(targetDay)
        setLocked(true)
        soundEngine.playDateLockChime()

        // Hold for a 1.2s celebratory beat on the locked square before reveal
        finishTimer = window.setTimeout(() => {
          if (!cancelled) {
            completeCallbackRef.current()
          }
        }, 1200)
        return
      }

      const current = schedule[idx]
      setActiveDay(current.day)
      setStepIndex(idx)
      setTrailDays((prev) => [...prev.slice(-3), current.day])
      soundEngine.playCalendarTick(idx / schedule.length, idx)

      stepTimer = window.setTimeout(() => {
        runStep(idx + 1)
      }, current.delayMs)
    }

    // Small initial 120ms beat so user sees the calendar before first hop
    stepTimer = window.setTimeout(() => {
      runStep(0)
    }, 120)

    return () => {
      cancelled = true
      if (stepTimer !== null) window.clearTimeout(stepTimer)
      if (finishTimer !== null) window.clearTimeout(finishTimer)
    }
  }, [schedule, targetDay])

  const progressPct = locked
    ? 100
    : Math.min(96, Math.round(((stepIndex + 1) / schedule.length) * 100))
  const characterMood: CharacterMood = locked ? 'cheering' : 'detective'

  return (
    <section
      className="search-stage stage-enter"
      aria-labelledby="calendar-search-heading"
    >
      <header className="search-banner">
        <div
          className={`search-status-pill ${locked ? 'search-status-pill--locked' : ''}`}
          role="status"
          aria-live="polite"
        >
          <span aria-hidden="true">{locked ? '🌟' : '🔎'}</span>
          <span>
            {locked
              ? `Magic Day Found: November ${targetDay}!`
              : `Scanning November for ${name}’s special day...`}
          </span>
        </div>

        <h1
          id="calendar-search-heading"
          ref={headingRef}
          tabIndex={-1}
          className="search-title"
        >
          {locked
            ? `Locked on November ${targetDay}!`
            : `Hunting November for ${name}`}
        </h1>
        <p className="search-subtitle">
          {locked
            ? 'Panda & Penguin found it—get ready for the birthday surprise!'
            : 'Watch Panda & Penguin scan all 30 November days...'}
        </p>
      </header>

      <div className="search-theater">
        <div className="theater-panda" aria-hidden="true">
          <div className="theater-char-box">
            <PandaSvg mood={characterMood} />
          </div>
          <span className={`speech-chip ${locked ? 'speech-chip--locked' : ''}`}>
            {locked ? `Nov ${targetDay}!! 🎉` : 'Checking clues... 🔍'}
          </span>
        </div>

        <div className="glass-card calendar-card">
          <div className="calendar-card-header">
            <h2 className="calendar-month-title">November</h2>
            <span className="calendar-hint-badge">
              {locked ? `✨ Nov ${targetDay}` : `Day ${activeDay}`}
            </span>
          </div>

          <div className="calendar-weekdays" aria-hidden="true">
            {WEEKDAYS.map((dayName) => (
              <div key={dayName} className="calendar-weekday">
                {dayName}
              </div>
            ))}
          </div>

          <ol
            className="calendar-grid"
            aria-label="November 1 through 30 calendar"
          >
            {NOVEMBER_DAYS.map((day) => {
              const isLockedTarget = locked && day === targetDay
              const isActive = !locked && day === activeDay
              const isTrail = !locked && !isActive && trailDays.includes(day)

              const classes = [
                'nov-cell',
                isTrail ? 'nov-cell--trail' : '',
                isActive ? 'nov-cell--active' : '',
                isLockedTarget ? 'nov-cell--locked' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <li
                  key={day}
                  className={classes}
                  aria-current={isLockedTarget ? 'date' : undefined}
                  aria-label={`November ${day}${isLockedTarget ? ', magic birthday found' : ''}`}
                >
                  <span>{day}</span>
                  {isLockedTarget ? (
                    <span className="nov-cell-sparkle" aria-hidden="true">
                      ✨
                    </span>
                  ) : null}
                </li>
              )
            })}
          </ol>

          <div
            className="search-progress-track"
            role="progressbar"
            aria-label="Calendar search progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
          >
            <div
              className="search-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        <div className="theater-penguin" aria-hidden="true">
          <div className="theater-char-box">
            <PenguinSvg mood={characterMood} />
          </div>
          <span className={`speech-chip ${locked ? 'speech-chip--locked' : ''}`}>
            {locked ? 'Yay!! Found it! 🥳' : 'Almost there! ✨'}
          </span>
        </div>
      </div>
    </section>
  )
}
