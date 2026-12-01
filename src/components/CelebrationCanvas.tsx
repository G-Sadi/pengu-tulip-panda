import { useEffect, useRef } from 'react'

interface CelebrationCanvasProps {
  megaBurstKey: number
}

interface ConfettiPiece {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  rotation: number
  vr: number
  life: number
  maxLife: number
  shape: 'rect' | 'circle' | 'star'
}

interface SparkParticle {
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  color: string
  life: number
  maxLife: number
}

interface Rocket {
  x: number
  y: number
  vx: number
  vy: number
  targetY: number
  color: string
}

interface Balloon {
  x: number
  y: number
  vy: number
  radius: number
  color: string
  phase: number
  swaySpeed: number
}

const PALETTE = ['#FF85B3', '#FCD34D', '#93C5FD', '#6EE7B7', '#F472B6', '#C4B5FD', '#FFFBF7']

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function CelebrationCanvas({ megaBurstKey }: CelebrationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const triggerMegaRef = useRef<(() => void) | null>(null)
  const lastBurstKeyRef = useRef(0)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const confetti: ConfettiPiece[] = []
    const sparks: SparkParticle[] = []
    const rockets: Rocket[] = []
    const balloons: Balloon[] = []

    const pickColor = (): string => PALETTE[Math.floor(Math.random() * PALETTE.length)] ?? '#FCD34D'

    const spawnConfettiCannon = (count: number) => {
      const shapes: ConfettiPiece['shape'][] = ['rect', 'circle', 'star']
      for (let i = 0; i < count; i += 1) {
        const fromLeft = i % 2 === 0
        const originX = fromLeft ? width * 0.08 : width * 0.92
        const originY = height * 0.9
        const angle = fromLeft
          ? -Math.PI / 2 + (Math.random() * 0.65 + 0.12)
          : -Math.PI / 2 - (Math.random() * 0.65 + 0.12)
        const speed = 10 + Math.random() * 11
        confetti.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 6,
          color: pickColor(),
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.24,
          life: 0,
          maxLife: 170 + Math.random() * 75,
          shape: shapes[i % shapes.length],
        })
      }
    }

    const spawnFireworkBurst = (bx: number, by: number, count: number, baseColor: string) => {
      for (let i = 0; i < count; i += 1) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16
        const speed = 2.2 + Math.random() * 5.2
        sparks.push({
          x: bx,
          y: by,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: 1.8 + Math.random() * 2.2,
          color: i % 4 === 0 ? '#FFFBF7' : baseColor,
          life: 0,
          maxLife: 48 + Math.random() * 26,
        })
      }
    }

    const launchRocket = () => {
      rockets.push({
        x: width * (0.18 + Math.random() * 0.64),
        y: height + 10,
        vx: (Math.random() - 0.5) * 2.2,
        vy: -(9.5 + Math.random() * 3.5),
        targetY: height * (0.14 + Math.random() * 0.28),
        color: pickColor(),
      })
    }

    const spawnBalloon = (startAtBottom: boolean) => {
      balloons.push({
        x: width * (0.06 + Math.random() * 0.88),
        y: startAtBottom ? height + 40 + Math.random() * 80 : height * (0.25 + Math.random() * 0.7),
        vy: -(0.55 + Math.random() * 0.65),
        radius: 14 + Math.random() * 11,
        color: pickColor(),
        phase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.018,
      })
    }

    const triggerInitialCelebration = () => {
      spawnConfettiCannon(84)
      launchRocket()
      launchRocket()
      for (let i = 0; i < 9; i += 1) {
        spawnBalloon(i > 3)
      }
    }

    const triggerMegaCelebration = () => {
      spawnConfettiCannon(120)
      launchRocket()
      burstTimers.push(window.setTimeout(launchRocket, 180))
      burstTimers.push(window.setTimeout(launchRocket, 360))
      burstTimers.push(window.setTimeout(() => spawnConfettiCannon(70), 260))
    }

    const burstTimers: number[] = []

    // Static calm celebratory frame for reduced-motion preference
    if (prefersReducedMotion()) {
      ctx.clearRect(0, 0, width, height)
      const staticBalloons = [
        { x: width * 0.1, y: height * 0.22, r: 18, c: '#FF85B3' },
        { x: width * 0.88, y: height * 0.2, r: 20, c: '#FCD34D' },
        { x: width * 0.14, y: height * 0.78, r: 16, c: '#93C5FD' },
        { x: width * 0.86, y: height * 0.76, r: 17, c: '#6EE7B7' },
      ]
      staticBalloons.forEach((b) => {
        ctx.save()
        ctx.globalAlpha = 0.42
        ctx.fillStyle = b.c
        ctx.beginPath()
        ctx.ellipse(b.x, b.y, b.r, b.r * 1.18, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })
      return () => {
        window.removeEventListener('resize', resize)
        triggerMegaRef.current = null
      }
    }

    triggerMegaRef.current = triggerMegaCelebration
    triggerInitialCelebration()

    let rafId = 0
    let frameCount = 0

    const drawFrame = () => {
      frameCount += 1
      ctx.clearRect(0, 0, width, height)

      // Ambient gentle fireworks every ~170 frames
      if (frameCount % 175 === 0 && rockets.length < 3) {
        launchRocket()
      }

      // Maintain cozy pastel balloons
      if (balloons.length < 9 && frameCount % 48 === 0) {
        spawnBalloon(true)
      }

      // Draw & update Balloons
      for (let i = balloons.length - 1; i >= 0; i -= 1) {
        const b = balloons[i]
        b.y += b.vy
        b.phase += b.swaySpeed
        const swayX = b.x + Math.sin(b.phase) * 14

        ctx.save()
        ctx.globalAlpha = 0.52
        // String
        ctx.strokeStyle = 'rgba(255, 251, 247, 0.45)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(swayX, b.y + b.radius * 1.18)
        ctx.quadraticCurveTo(swayX + 6, b.y + b.radius * 1.9, swayX - 4, b.y + b.radius * 2.7)
        ctx.stroke()

        // Balloon Body
        ctx.fillStyle = b.color
        ctx.beginPath()
        ctx.ellipse(swayX, b.y, b.radius, b.radius * 1.18, 0, 0, Math.PI * 2)
        ctx.fill()

        // Highlight glint
        ctx.fillStyle = 'rgba(255, 255, 255, 0.55)'
        ctx.beginPath()
        ctx.ellipse(
          swayX - b.radius * 0.34,
          b.y - b.radius * 0.36,
          b.radius * 0.2,
          b.radius * 0.34,
          -0.4,
          0,
          Math.PI * 2,
        )
        ctx.fill()
        ctx.restore()

        if (b.y < -b.radius * 3.5) {
          balloons.splice(i, 1)
        }
      }

      // Draw & update Rockets
      for (let i = rockets.length - 1; i >= 0; i -= 1) {
        const r = rockets[i]
        r.x += r.vx
        r.y += r.vy
        r.vy += 0.14

        ctx.save()
        ctx.fillStyle = r.color
        ctx.shadowColor = r.color
        ctx.shadowBlur = 10
        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        if (r.y <= r.targetY || r.vy >= -1.2) {
          spawnFireworkBurst(r.x, r.y, 28, r.color)
          rockets.splice(i, 1)
        }
      }

      // Draw & update Firework Sparks
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const s = sparks[i]
        s.life += 1
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.96
        s.vy = s.vy * 0.96 + 0.06
        const alpha = Math.max(0, 1 - s.life / s.maxLife)

        ctx.save()
        ctx.globalAlpha = alpha
        ctx.fillStyle = s.color
        ctx.shadowColor = s.color
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.radius * alpha + 0.5, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()

        if (s.life >= s.maxLife) {
          sparks.splice(i, 1)
        }
      }

      // Draw & update Confetti
      for (let i = confetti.length - 1; i >= 0; i -= 1) {
        const c = confetti[i]
        c.life += 1
        c.x += c.vx
        c.y += c.vy
        c.vx *= 0.985
        c.vy += 0.24
        c.rotation += c.vr

        const fade = c.life > c.maxLife * 0.72
          ? Math.max(0, 1 - (c.life - c.maxLife * 0.72) / (c.maxLife * 0.28))
          : 1

        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.rotate(c.rotation)
        ctx.scale(Math.cos(c.life * 0.14), 1)
        ctx.globalAlpha = fade * 0.95
        ctx.fillStyle = c.color

        if (c.shape === 'circle') {
          ctx.beginPath()
          ctx.arc(0, 0, c.size * 0.48, 0, Math.PI * 2)
          ctx.fill()
        } else if (c.shape === 'star') {
          ctx.beginPath()
          ctx.moveTo(0, -c.size * 0.65)
          ctx.lineTo(c.size * 0.55, c.size * 0.55)
          ctx.lineTo(-c.size * 0.55, c.size * 0.55)
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.fillRect(-c.size / 2, -c.size * 0.35, c.size, c.size * 0.7)
        }
        ctx.restore()

        if (c.life >= c.maxLife || c.y > height + 40) {
          confetti.splice(i, 1)
        }
      }

      rafId = window.requestAnimationFrame(drawFrame)
    }

    rafId = window.requestAnimationFrame(drawFrame)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      burstTimers.forEach((id) => window.clearTimeout(id))
      triggerMegaRef.current = null
    }
  }, [])

  useEffect(() => {
    if (megaBurstKey > lastBurstKeyRef.current) {
      lastBurstKeyRef.current = megaBurstKey
      triggerMegaRef.current?.()
    }
  }, [megaBurstKey])

  return (
    <canvas
      ref={canvasRef}
      className="celebration-canvas"
      aria-hidden="true"
    />
  )
}
