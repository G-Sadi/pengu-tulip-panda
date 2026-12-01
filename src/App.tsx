import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { BirthdayCelebration } from './components/BirthdayCelebration'
import { DateStep } from './components/DateStep'
import { NameStep } from './components/NameStep'
import { NovemberCalendarSearch } from './components/NovemberCalendarSearch'
import type { AppStage } from './types/birthday'
import { soundEngine } from './utils/soundEngine'

const STARS = [
  { left: '7%', top: '12%', size: 3, dur: '3.6s', delay: '0.2s' },
  { left: '16%', top: '26%', size: 2, dur: '4.5s', delay: '1.1s' },
  { left: '24%', top: '8%', size: 4, dur: '5.2s', delay: '0.5s' },
  { left: '38%', top: '15%', size: 2, dur: '3.8s', delay: '2.0s' },
  { left: '54%', top: '9%', size: 3, dur: '4.2s', delay: '0.7s' },
  { left: '68%', top: '19%', size: 4, dur: '5.0s', delay: '1.5s' },
  { left: '82%', top: '11%', size: 2.5, dur: '3.4s', delay: '0.9s' },
  { left: '91%', top: '28%', size: 3, dur: '4.8s', delay: '1.8s' },
  { left: '11%', top: '64%', size: 2.5, dur: '4.4s', delay: '0.3s' },
  { left: '22%', top: '82%', size: 3.5, dur: '5.5s', delay: '1.3s' },
  { left: '77%', top: '74%', size: 3, dur: '4.1s', delay: '0.6s' },
  { left: '89%', top: '86%', size: 4, dur: '4.9s', delay: '1.9s' },
]

interface InitialUrlState {
  stage: AppStage
  name: string
  day: number
  fromSharedLink: boolean
}

function parseInitialStateFromUrl(): InitialUrlState {
  if (typeof window === 'undefined') {
    return { stage: 'name', name: '', day: 27, fromSharedLink: false }
  }

  const params = new URLSearchParams(window.location.search)
  const rawName = (params.get('name') ?? '').trim().slice(0, 40)
  const rawDay = params.get('day') ?? ''
  const parsedDay = /^\d{1,2}$/.test(rawDay.trim())
    ? Number.parseInt(rawDay.trim(), 10)
    : Number.NaN

  const hasValidDay = Number.isInteger(parsedDay) && parsedDay >= 1 && parsedDay <= 30

  if (rawName && hasValidDay) {
    return {
      stage: 'celebration',
      name: rawName,
      day: parsedDay,
      fromSharedLink: true,
    }
  }

  if (rawName) {
    return {
      stage: 'date',
      name: rawName,
      day: 27,
      fromSharedLink: false,
    }
  }

  return { stage: 'name', name: '', day: 27, fromSharedLink: false }
}

function navigateWithViewTransition(
  update: () => void,
  direction: 'forward' | 'backward',
): void {
  const doc = document as Document & {
    startViewTransition?: (opts: { update: () => void; types?: string[] }) => unknown
  }
  if (typeof doc.startViewTransition === 'function') {
    doc.startViewTransition({
      update: () => {
        flushSync(update)
      },
      types: [direction],
    })
    return
  }
  update()
}

export function App() {
  const [initialState] = useState<InitialUrlState>(parseInitialStateFromUrl)
  const [stage, setStage] = useState<AppStage>(initialState.stage)
  const [birthdayName, setBirthdayName] = useState(initialState.name)
  const [birthdayDay, setBirthdayDay] = useState<number>(initialState.day)
  const [hasUserGesture, setHasUserGesture] = useState(!initialState.fromSharedLink)
  const [searchRunId, setSearchRunId] = useState(0)
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted())
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const announceTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return soundEngine.subscribe(setMuted)
  }, [])

  useEffect(() => {
    const titles: Record<AppStage, string> = {
      name: 'Who Are We Celebrating? | Panda & Penguin Birthday',
      date: 'Pick November Date | Panda & Penguin Birthday',
      searching: 'Finding Magic Day | Panda & Penguin Birthday',
      celebration: `Happy Birthday ${birthdayName || 'Friend'}! | Panda & Penguin`,
    }
    document.title = titles[stage]
  }, [stage, birthdayName])

  useEffect(() => {
    return () => {
      if (announceTimerRef.current !== null) {
        window.clearTimeout(announceTimerRef.current)
      }
    }
  }, [])

  const announce = useCallback((msg: string) => {
    if (announceTimerRef.current !== null) {
      window.clearTimeout(announceTimerRef.current)
    }
    setLiveAnnouncement('')
    announceTimerRef.current = window.setTimeout(() => {
      setLiveAnnouncement(msg)
    }, 350)
  }, [])

  const handleToggleSound = () => {
    const wasBeforeGesture = !hasUserGesture
    setHasUserGesture(true)
    if (wasBeforeGesture && stage === 'celebration' && !muted && !soundEngine.isMelodyActive()) {
      soundEngine.unlock()
      soundEngine.playUiTap()
      soundEngine.startBirthdayMelody()
      return
    }
    const nextMuted = soundEngine.toggleMute()
    if (!nextMuted) {
      soundEngine.playUiTap()
      if (stage === 'celebration' && !soundEngine.isMelodyActive()) {
        soundEngine.startBirthdayMelody()
      }
    }
  }

  const handleSubmitName = (name: string) => {
    setHasUserGesture(true)
    setBirthdayName(name)
    navigateWithViewTransition(() => {
      setStage('date')
    }, 'forward')
  }

  const handleBackToName = () => {
    setHasUserGesture(true)
    navigateWithViewTransition(() => {
      setStage('name')
    }, 'backward')
  }

  const handleSubmitDay = (day: number) => {
    setHasUserGesture(true)
    setBirthdayDay(day)
    setSearchRunId((id) => id + 1)
    navigateWithViewTransition(() => {
      setStage('searching')
    }, 'forward')
  }

  const handleSearchComplete = useCallback(() => {
    soundEngine.playPopChime()
    navigateWithViewTransition(() => {
      setStage('celebration')
    }, 'forward')
  }, [])

  const handleReplayMagic = () => {
    setHasUserGesture(true)
    setSearchRunId((id) => id + 1)
    navigateWithViewTransition(() => {
      setStage('searching')
    }, 'backward')
  }

  const handleStartOver = () => {
    setHasUserGesture(true)
    if (window.location.search) {
      window.history.replaceState(null, '', window.location.pathname)
    }
    navigateWithViewTransition(() => {
      setStage('name')
    }, 'backward')
  }

  return (
    <div className="storybook-shell">
      <div className="aurora-layer" aria-hidden="true">
        <div className="aurora-orb aurora-orb--pink" />
        <div className="aurora-orb aurora-orb--gold" />
        <div className="aurora-orb aurora-orb--ice" />
        <div className="starfield">
          {STARS.map((star, idx) => (
            <span
              key={idx}
              className="star-dot"
              style={
                {
                  left: star.left,
                  top: star.top,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  '--twinkle-duration': star.dur,
                  '--twinkle-delay': star.delay,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      {/* Centralized polite live region for validation & stage announcements */}
      <div className="visually-hidden" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      <header className="topbar">
        <div className="brand-pill">
          <span aria-hidden="true">🐼</span>
          <span>
            Panda &amp; Penguin<span className="brand-word-extra"> Storybook</span>
          </span>
          <span aria-hidden="true">🐧</span>
        </div>

        <button
          type="button"
          className="btn-secondary"
          aria-pressed={!muted}
          onClick={handleToggleSound}
        >
          <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
          <span>
            Sound <span aria-hidden="true">{muted ? 'Off' : 'On'}</span>
          </span>
        </button>
      </header>

      <main className="stage-main">
        {stage === 'name' ? (
          <NameStep
            initialName={birthdayName}
            onSubmitName={handleSubmitName}
            onAnnounceError={announce}
          />
        ) : null}

        {stage === 'date' ? (
          <DateStep
            name={birthdayName}
            initialDay={birthdayDay}
            onBack={handleBackToName}
            onSubmitDay={handleSubmitDay}
            onAnnounceError={announce}
          />
        ) : null}

        {stage === 'searching' ? (
          <NovemberCalendarSearch
            key={searchRunId}
            name={birthdayName}
            targetDay={birthdayDay}
            onSearchComplete={handleSearchComplete}
          />
        ) : null}

        {stage === 'celebration' ? (
          <BirthdayCelebration
            name={birthdayName}
            day={birthdayDay}
            autoStartMusic={hasUserGesture}
            onReplayMagic={handleReplayMagic}
            onStartOver={handleStartOver}
          />
        ) : null}
      </main>

      <footer className="stage-footer">
        Crafted with stardust by Panda &amp; Penguin
      </footer>
    </div>
  )
}

export default App
