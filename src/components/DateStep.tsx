import { useEffect, useId, useRef, useState } from 'react'
import type { CharacterMood } from '../types/birthday'
import { soundEngine } from '../utils/soundEngine'
import { PandaSvg } from './PandaSvg'
import { PenguinSvg } from './PenguinSvg'
import '../styles/steps.css'

interface DateStepProps {
  name: string
  initialDay: number | null
  onBack: () => void
  onSubmitDay: (day: number) => void
  onAnnounceError?: (message: string) => void
}

const NOVEMBER_DAYS = Array.from({ length: 30 }, (_, i) => i + 1)

export function DateStep({
  name,
  initialDay,
  onBack,
  onSubmitDay,
  onAnnounceError,
}: DateStepProps) {
  const [dayText, setDayText] = useState<string>(initialDay ? String(initialDay) : '27')
  const [hasInteracted, setHasInteracted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [mood, setMood] = useState<CharacterMood>('curious')

  const headingRef = useRef<HTMLHeadingElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const moodTimerRef = useRef<number | null>(null)
  const uid = useId()
  const inputId = `november-day-${uid}`
  const hintId = `day-hint-${uid}`
  const errorId = `day-error-${uid}`

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    return () => {
      if (moodTimerRef.current !== null) {
        window.clearTimeout(moodTimerRef.current)
      }
    }
  }, [])

  const parseValidDay = (raw: string): number | null => {
    const trimmed = raw.trim()
    if (!/^\d{1,2}$/.test(trimmed)) return null
    const n = Number.parseInt(trimmed, 10)
    if (n < 1 || n > 30) return null
    return n
  }

  const validateDay = (raw: string): string => {
    if (!raw.trim()) {
      return 'Please pick or type a November day between 1 and 30.'
    }
    const parsed = parseValidDay(raw)
    if (parsed === null) {
      return 'November has 30 days—please enter a number from 1 to 30.'
    }
    return ''
  }

  const selectedDay = parseValidDay(dayText)

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/[^\d]/g, '').slice(0, 2)
    setDayText(cleaned)
    setHasInteracted(true)
    e.target.setCustomValidity('')
    if (errorMsg) {
      setErrorMsg(validateDay(cleaned))
    }
  }

  const handlePickDay = (day: number) => {
    soundEngine.unlock()
    soundEngine.playUiTap()
    setDayText(String(day))
    setHasInteracted(true)
    setErrorMsg('')
    inputRef.current?.setCustomValidity('')
    setMood('cheering')
    if (moodTimerRef.current !== null) {
      window.clearTimeout(moodTimerRef.current)
    }
    moodTimerRef.current = window.setTimeout(() => {
      setMood('curious')
      moodTimerRef.current = null
    }, 650)
  }

  const handleBlur = () => {
    if (!hasInteracted) return
    const nextErr = validateDay(dayText)
    setErrorMsg(nextErr)
    inputRef.current?.setCustomValidity(nextErr)
    if (nextErr && onAnnounceError) {
      onAnnounceError(`November day: ${nextErr}`)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    soundEngine.unlock()
    setHasInteracted(true)

    const nextErr = validateDay(dayText)
    if (nextErr) {
      setErrorMsg(nextErr)
      if (inputRef.current) {
        inputRef.current.setCustomValidity(nextErr)
        inputRef.current.focus()
      }
      if (onAnnounceError) {
        onAnnounceError(`November day: ${nextErr}`)
      }
      return
    }

    const validDay = parseValidDay(dayText)
    if (validDay !== null) {
      soundEngine.playUiTap()
      onSubmitDay(validDay)
    }
  }

  const describedBy = errorMsg ? `${hintId} ${errorId}` : hintId

  return (
    <div className="step-wrapper stage-enter">
      <div className="peek-duo" aria-hidden="true">
        <div className="peek-character">
          <PandaSvg mood={mood} peek />
        </div>
        <div className="peek-character">
          <PenguinSvg mood={mood} peek />
        </div>
      </div>

      <section className="glass-card step-card" aria-labelledby={`step2-title-${uid}`}>
        <nav className="step-progress" aria-label="Birthday story progress">
          <ol className="step-progress__list">
            <li className="step-progress__item step-progress__item--done">
              <span className="step-progress__dot" aria-hidden="true" />
              <span>1. Name</span>
            </li>
            <li aria-hidden="true">›</li>
            <li className="step-progress__item step-progress__item--active" aria-current="step">
              <span className="step-progress__dot" aria-hidden="true" />
              <span>2. November Day</span>
            </li>
            <li aria-hidden="true">›</li>
            <li className="step-progress__item">
              <span className="step-progress__dot" aria-hidden="true" />
              <span>3. Magic Reveal</span>
            </li>
          </ol>
        </nav>

        <header className="step-header">
          <span className="step-eyebrow">🗓️ Locked to Cozy November</span>
          <h1
            id={`step2-title-${uid}`}
            ref={headingRef}
            tabIndex={-1}
            className="step-title"
          >
            Which November day is {name}’s birthday?
          </h1>
          <p className="step-subtitle">
            Type the day number or tap a tile below—then our detectives will hunt for it!
          </p>
        </header>

        <form className="step-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor={inputId} className="field-label">
              November birthday date (1–30)
            </label>
            <span id={hintId} className="field-hint">
              Month is locked to November. Enter a day between 1 and 30 or tap a number below.
            </span>

            <div className="november-picker-bar">
              <div className="month-lock-pill">
                <span>🍂 November</span>
                <span className="month-lock-badge">Month Locked</span>
              </div>

              <input
                ref={inputRef}
                id={inputId}
                name="novemberDay"
                type="text"
                inputMode="numeric"
                pattern="^(?:[1-9]|[12][0-9]|30)$"
                maxLength={2}
                required
                enterKeyHint="go"
                aria-describedby={describedBy}
                aria-invalid={errorMsg ? 'true' : 'false'}
                className={`field-input day-input-compact ${errorMsg ? 'is-invalid-field' : ''}`}
                placeholder="Day"
                value={dayText}
                onChange={handleTextChange}
                onBlur={handleBlur}
              />
            </div>

            <div id={errorId} className="field-error" hidden={!errorMsg}>
              <span role="img" aria-label="Error">
                ⚠️
              </span>
              <span>{errorMsg}</span>
            </div>
          </div>

          <div
            className="november-quick-grid"
            role="group"
            aria-label="Quick pick a November day from 1 to 30"
          >
            {NOVEMBER_DAYS.map((day) => (
              <button
                key={day}
                type="button"
                className="day-chip"
                aria-pressed={selectedDay === day}
                aria-label={`November ${day}`}
                onClick={() => handlePickDay(day)}
              >
                {day}
              </button>
            ))}
          </div>

          <div className="step-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                soundEngine.playUiTap()
                onBack()
              }}
            >
              <span aria-hidden="true">←</span>
              <span>Back</span>
            </button>

            <button type="submit" className="btn-primary">
              <span>Find the Magic Day ✨</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
