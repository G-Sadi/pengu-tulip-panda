import { useEffect, useState } from 'react'
import { PandaSvg } from './components/PandaSvg'
import { PenguinSvg } from './components/PenguinSvg'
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

export function App() {
  const [stage] = useState<AppStage>('name')
  const [muted, setMuted] = useState<boolean>(() => soundEngine.isMuted())

  useEffect(() => {
    return soundEngine.subscribe(setMuted)
  }, [])

  const handleToggleSound = () => {
    const nextMuted = soundEngine.toggleMute()
    if (!nextMuted) {
      soundEngine.playUiTap()
    }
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

      <header className="topbar">
        <div className="brand-pill">
          <span aria-hidden="true">🐼</span>
          <span>Panda &amp; Penguin Storybook</span>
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
        <section
          className="glass-card stage-enter"
          style={{ maxInlineSize: '560px', padding: '2rem', textAlign: 'center' }}
        >
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '1rem' }}>
            <div style={{ width: '112px' }}>
              <PandaSvg mood="idle" label="Cute party panda" />
            </div>
            <div style={{ width: '112px' }}>
              <PenguinSvg mood="idle" label="Cute party penguin" />
            </div>
          </div>
          <h1>Cozy Birthday Magic</h1>
          <p style={{ marginTop: '0.75rem', color: 'var(--text-secondary)' }}>
            Stage: {stage}
          </p>
        </section>
      </main>

      <footer className="stage-footer">
        Crafted with stardust by Panda &amp; Penguin
      </footer>
    </div>
  )
}

export default App
