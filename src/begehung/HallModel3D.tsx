import {
  useCallback,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { PIN_KIND_META, type BegehungPin } from './pins'

type HallModel3DProps = {
  pins: BegehungPin[]
  selectedId: string | null
  onSelect: (id: string) => void
  statusText: string
}

/** Perspektivisches Hallen-Volumen (CSS 3D), drehbar — Probelauf-Demo. */
export function HallModel3D({ pins, selectedId, onSelect, statusText }: HallModel3DProps) {
  const [yaw, setYaw] = useState(-28)
  const [pitch, setPitch] = useState(62)
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('.hall-pin')) return
      e.currentTarget.setPointerCapture(e.pointerId)
      drag.current = { x: e.clientX, y: e.clientY, yaw, pitch }
    },
    [yaw, pitch],
  )

  const onPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    setYaw(drag.current.yaw + dx * 0.35)
    setPitch(Math.min(78, Math.max(28, drag.current.pitch + dy * 0.25)))
  }, [])

  const onPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }, [])

  return (
    <div className="hall3d" aria-label="3D-Hallenmodell">
      <div className="hall3d__status" role="status">
        {statusText}
      </div>
      <div
        className="hall3d__stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="hall3d__scene"
          style={{
            transform: `rotateX(${pitch}deg) rotateZ(${yaw}deg)`,
          }}
        >
          <div className="hall3d__room">
            <div className="hall3d__face hall3d__face--floor" />
            <div className="hall3d__face hall3d__face--ceiling" />
            <div className="hall3d__face hall3d__face--back" />
            <div className="hall3d__face hall3d__face--front" />
            <div className="hall3d__face hall3d__face--left" />
            <div className="hall3d__face hall3d__face--right" />
            <div className="hall3d__rack hall3d__rack--a" />
            <div className="hall3d__rack hall3d__rack--b" />

            {pins.map((pin) => {
              const meta = PIN_KIND_META[pin.kind]
              const active = pin.id === selectedId
              // Map % coords onto floor plane (room is 420×280 centered)
              const x = ((pin.x / 100) * 420 - 210)
              const z = ((pin.y / 100) * 280 - 140)
              const y = pin.z * 18
              return (
                <button
                  key={pin.id}
                  type="button"
                  className={active ? 'hall-pin is-active' : 'hall-pin'}
                  style={
                    {
                      transform: `translate3d(${x}px, ${-y}px, ${z}px) rotateX(-90deg) rotateZ(${-yaw}deg)`,
                      '--pin': meta.color,
                      '--pin-accent': meta.accent,
                    } as CSSProperties
                  }
                  onClick={(ev) => {
                    ev.stopPropagation()
                    onSelect(pin.id)
                  }}
                  aria-pressed={active}
                  aria-label={pin.label}
                >
                  <span className="hall-pin__stem" />
                  <span className="hall-pin__dot">
                    <span className="hall-pin__code">{meta.short}</span>
                  </span>
                  <span className="hall-pin__label">{pin.label}</span>
                </button>
              )
            })}
          </div>
        </div>
        <p className="hall3d__hint">Ziehen zum Drehen · Scroll/Zoom später</p>
      </div>
    </div>
  )
}
