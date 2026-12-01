import { useCallback, useEffect, useId, useRef } from 'react'
import { PandaSvg } from './PandaSvg'
import { PenguinSvg } from './PenguinSvg'

interface GiftModalProps {
  open: boolean
  name: string
  day: number
  onClose: () => void
}

let cachedSupportsDisplayTransition: boolean | undefined

function canTransitionDisplay(): boolean {
  if (cachedSupportsDisplayTransition !== undefined) {
    return cachedSupportsDisplayTransition
  }
  if (
    typeof window === 'undefined' ||
    !window.CSS?.supports?.('transition-behavior', 'allow-discrete') ||
    !document.body
  ) {
    return false
  }
  const probe = document.createElement('div')
  probe.style.cssText = 'transition: display 1s allow-discrete !important; display: block;'
  document.body.appendChild(probe)
  const initialDisplay = getComputedStyle(probe).display
  probe.style.display = 'none'
  cachedSupportsDisplayTransition =
    initialDisplay === 'block' && getComputedStyle(probe).display === 'block'
  probe.remove()
  return cachedSupportsDisplayTransition
}

function supportsTopLayerExit(): boolean {
  return Boolean(window.CSS?.supports?.('overlay', 'auto')) && canTransitionDisplay()
}

export function GiftModal({ open, name, day, onClose }: GiftModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const uid = useId()
  const titleId = `gift-letter-title-${uid}`

  const closeWithAnimation = useCallback(async () => {
    const dialog = dialogRef.current
    if (!dialog || !dialog.open) return

    if (!supportsTopLayerExit()) {
      dialog.setAttribute('data-closing', '')
      const animations = dialog.getAnimations({ subtree: true })
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise<void>((resolve) => window.setTimeout(resolve, 500)),
        ])
      }
      if (!dialog.hasAttribute('data-closing')) return
      dialog.removeAttribute('data-closing')
    }

    dialog.close()
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      dialog.removeAttribute('data-closing')
      if (!dialog.open) {
        dialog.showModal()
        closeBtnRef.current?.focus({ preventScroll: true })
      }
    } else if (dialog.open) {
      void closeWithAnimation()
    }
  }, [open, closeWithAnimation])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleClose = () => {
      dialog.returnValue = ''
      dialog.removeAttribute('data-closing')
      onClose()
    }

    const handleCancel = (event: Event) => {
      if (!supportsTopLayerExit()) {
        event.preventDefault()
        void closeWithAnimation()
      }
    }

    dialog.addEventListener('close', handleClose)
    dialog.addEventListener('cancel', handleCancel)

    // Light-dismiss fallback for browsers without native closedby="any"
    let cleanupPointerFallback: (() => void) | undefined
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect()
        return (
          e.clientX < rect.left ||
          e.clientX > rect.right ||
          e.clientY < rect.top ||
          e.clientY > rect.bottom
        )
      }
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          void closeWithAnimation()
        }
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      cleanupPointerFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      dialog.removeEventListener('cancel', handleCancel)
      cleanupPointerFallback?.()
    }
  }, [onClose, closeWithAnimation])

  return (
    <dialog
      ref={dialogRef}
      className="gift-dialog"
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="gift-dialog-inner">
        <div className="gift-dialog-top">
          <span className="gift-date-tag">
            <span aria-hidden="true">🗓️</span>
            <span>November {day} • Magic Birthday Card</span>
          </span>

          <button
            ref={closeBtnRef}
            type="button"
            className="gift-close-btn"
            aria-label="Close birthday wish card"
            autoFocus
            onClick={() => void closeWithAnimation()}
          >
            ✕
          </button>
        </div>

        <h1 id={titleId} className="gift-letter-title">
          A Special Birthday Wish for {name}
        </h1>

        <div className="gift-letter-paper">
          <p className="gift-salutation">Dear {name},</p>
          <p>
            When Panda and Penguin searched every single square of November, one date
            shone brighter than all the stars—<strong>November {day}</strong>!
          </p>
          <p>
            May this new chapter wrap you in cozy mornings, unexpected laughter, sweet
            celebrations, and dreams that unfold effortlessly in golden light. Never
            stop shining with the warmth that makes you so wonderfully <em>you</em>.
          </p>
          <p>
            Happy Birthday, {name}! Make the biggest wish today—we’re cheering for you
            every step of the way! ✨🎂
          </p>

          <div className="gift-signature">
            <span>With bamboo hugs &amp; happy waddles, Panda &amp; Penguin</span>
            <span className="gift-mini-duo" aria-hidden="true">
              <span className="gift-mini-char">
                <PandaSvg mood="celebrating" />
              </span>
              <span className="gift-mini-char">
                <PenguinSvg mood="celebrating" />
              </span>
            </span>
          </div>
        </div>

        <div className="gift-dialog-footer">
          <button
            type="button"
            className="btn-primary"
            onClick={() => void closeWithAnimation()}
          >
            Keep Celebrating 🎉
          </button>
        </div>
      </div>
    </dialog>
  )
}
