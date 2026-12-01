import { useEffect, useId, useRef, useState } from 'react'
import type { CharacterMood } from '../types/birthday'
import { soundEngine } from '../utils/soundEngine'
import { PandaSvg } from './PandaSvg'
import { PenguinSvg } from './PenguinSvg'
import '../styles/steps.css'

interface NameStepProps {
  initialName: string
  onSubmitName: (name: string) => void
  onAnnounceError?: (message: string) => void
}

export function NameStep({
  initialName,
  onSubmitName,
  onAnnounceError,
}: NameStepProps) {
  const [value, setValue] = useState(initialName)
  const [isFocused, setIsFocused] = useState(false)
  const [hasInteracted, setHasInteracted] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const headingRef = useRef<HTMLHeadingElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const uid = useId()
  const inputId = `birthday-name-${uid}`
  const hintId = `name-hint-${uid}`
  const errorId = `name-error-${uid}`

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  const validateName = (raw: string): string => {
    const trimmed = raw.trim()
    if (!trimmed) {
      return 'Please enter the birthday star’s name so Panda & Penguin know who to celebrate.'
    }
    if (trimmed.length > 40) {
      return 'Please keep the name under 40 characters.'
    }
    return ''
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value
    setValue(next)
    e.target.setCustomValidity('')
    if (errorMsg) {
      const nextErr = validateName(next)
      setErrorMsg(nextErr)
    }
  }

  const handleBlur = () => {
    setIsFocused(false)
    if (!hasInteracted && value.length === 0) return
    const nextErr = validateName(value)
    setErrorMsg(nextErr)
    inputRef.current?.setCustomValidity(nextErr)
    if (nextErr && onAnnounceError) {
      onAnnounceError(`Birthday person's name: ${nextErr}`)
    }
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    soundEngine.unlock()
    setHasInteracted(true)

    const nextErr = validateName(value)
    if (nextErr) {
      setErrorMsg(nextErr)
      if (inputRef.current) {
        inputRef.current.setCustomValidity(nextErr)
        inputRef.current.focus()
      }
      if (onAnnounceError) {
        onAnnounceError(`Birthday person's name: ${nextErr}`)
      }
      return
    }

    soundEngine.playUiTap()
    onSubmitName(value.trim())
  }

  const mood: CharacterMood =
    isFocused || value.trim().length > 0 ? 'curious' : 'idle'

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

      <section className="glass-card step-card" aria-labelledby={`step1-title-${uid}`}>
        <nav className="step-progress" aria-label="Birthday story progress">
          <ol className="step-progress__list">
            <li className="step-progress__item step-progress__item--active" aria-current="step">
              <span className="step-progress__dot" aria-hidden="true" />
              <span>1. Name</span>
            </li>
            <li aria-hidden="true">›</li>
            <li className="step-progress__item">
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
          <span className="step-eyebrow">✨ A Cozy Birthday Surprise</span>
          <h1
            id={`step1-title-${uid}`}
            ref={headingRef}
            tabIndex={-1}
            className="step-title"
          >
            Who are we celebrating today?
          </h1>
          <p className="step-subtitle">
            Panda &amp; Penguin have wrapped a special wish—tell them the lucky person’s name!
          </p>
        </header>

        <form className="step-form" onSubmit={handleSubmit} noValidate>
          <div className="field-group">
            <label htmlFor={inputId} className="field-label">
              Birthday star’s name
            </label>
            <span id={hintId} className="field-hint">
              Used to personalize the calendar hunt, cake banner, and gift card.
            </span>
            <input
              ref={inputRef}
              id={inputId}
              name="birthdayName"
              type="text"
              className={`field-input ${errorMsg ? 'is-invalid-field' : ''}`}
              placeholder="Enter name (e.g. Tamuni)"
              value={value}
              maxLength={40}
              required
              autoComplete="name"
              enterKeyHint="next"
              aria-describedby={describedBy}
              aria-invalid={errorMsg ? 'true' : 'false'}
              onFocus={() => {
                setIsFocused(true)
                setHasInteracted(true)
              }}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
            <div id={errorId} className="field-error" hidden={!errorMsg}>
              <span role="img" aria-label="Error">
                ⚠️
              </span>
              <span>{errorMsg}</span>
            </div>
          </div>

          <div className="step-actions step-actions--single">
            <button type="submit" className="btn-primary">
              <span>Next</span>
              <span aria-hidden="true">→</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  )
}
