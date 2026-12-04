import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { HALL_METRICS, PIN_KIND_META, type BegehungPin } from './pins'

type HallModel3DProps = {
  pins: BegehungPin[]
  selectedId: string | null
  onSelect: (id: string) => void
  statusText: string
  floorPlanUrl?: string
  videoUrl?: string
}

/** Perspektivisches Hallen-Volumen am Oknal-Grundriss (CSS 3D), drehbar. */
export function HallModel3D({
  pins,
  selectedId,
  onSelect,
  statusText,
  floorPlanUrl = HALL_METRICS.floorPlanUrl,
  videoUrl = HALL_METRICS.videoUrl,
}: HallModel3DProps) {
  const [yaw, setYaw] = useState(-22)
  const [pitch, setPitch] = useState(68)
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  /** Längliche Halle 86,5 × 24 → ca. 3,6:1 */
  const size = useMemo(() => {
    const ratio = HALL_METRICS.lengthM / HALL_METRICS.widthM
    const lengthPx = 560
    const widthPx = Math.round(lengthPx / ratio)
    const heightPx = Math.round((HALL_METRICS.heightM / HALL_METRICS.widthM) * widthPx)
    return { lengthPx, widthPx, heightPx, ratio }
  }, [])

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
    setPitch(Math.min(82, Math.max(32, drag.current.pitch + dy * 0.25)))
  }, [])

  const onPointerUp = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    drag.current = null
    try {
      e.currentTarget.releasePointerCapture(e.pointerId)
    } catch {
      /* ignore */
    }
  }, [])

  const { lengthPx, widthPx, heightPx } = size
  const halfL = lengthPx / 2
  const halfW = widthPx / 2

  return (
    <div className="hall3d" aria-label="3D-Hallenmodell Oknal EG">
      <div className="hall3d__status" role="status">
        {statusText}
      </div>
      <p className="hall3d__align">
        Ausrichtung Probelauf: Wände am Grundriss · Halle {HALL_METRICS.lengthM} m ×{' '}
        {HALL_METRICS.widthM} m (Konzept)
      </p>

      <div className="hall3d__body">
        <div
          className="hall3d__stage"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <div
            className="hall3d__scene"
            style={
              {
                width: lengthPx,
                height: widthPx,
                marginLeft: -halfL,
                marginTop: -halfW,
                transform: `rotateX(${pitch}deg) rotateZ(${yaw}deg)`,
                '--hall-l': `${lengthPx}px`,
                '--hall-w': `${widthPx}px`,
                '--hall-h': `${heightPx}px`,
              } as CSSProperties
            }
          >
            <div className="hall3d__room">
              <div
                className="hall3d__face hall3d__face--floor hall3d__face--plan"
                style={{
                  width: lengthPx,
                  height: widthPx,
                  backgroundImage: `linear-gradient(rgba(7,24,32,0.28), rgba(7,24,32,0.28)), url(${floorPlanUrl})`,
                }}
              />
              <div
                className="hall3d__face hall3d__face--ceiling"
                style={{
                  width: lengthPx,
                  height: widthPx,
                  transform: `rotateX(90deg) translateZ(${heightPx}px)`,
                }}
              />
              <div
                className="hall3d__face hall3d__face--back"
                style={{
                  width: lengthPx,
                  height: heightPx,
                  transform: `translateZ(${-halfW}px) translateY(${-heightPx}px)`,
                }}
              />
              <div
                className="hall3d__face hall3d__face--front"
                style={{
                  width: lengthPx,
                  height: heightPx,
                  transform: `translateZ(${halfW}px) translateY(${-heightPx}px)`,
                }}
              />
              <div
                className="hall3d__face hall3d__face--left"
                style={{
                  width: widthPx,
                  height: heightPx,
                  transform: `rotateY(90deg) translateZ(0px) translateX(${-halfW}px) translateY(${-heightPx}px)`,
                }}
              />
              <div
                className="hall3d__face hall3d__face--right"
                style={{
                  width: widthPx,
                  height: heightPx,
                  transform: `rotateY(-90deg) translateZ(${-lengthPx}px) translateX(${halfW}px) translateY(${-heightPx}px)`,
                }}
              />

              {pins.map((pin) => {
                const meta = PIN_KIND_META[pin.kind]
                const active = pin.id === selectedId
                const x = (pin.x / 100) * lengthPx - halfL
                const z = (pin.y / 100) * widthPx - halfW
                const y = pin.z * 14
                return (
                  <button
                    key={pin.id}
                    type="button"
                    className={active ? 'hall-pin is-active' : 'hall-pin'}
                    style={
                      {
                        left: halfL,
                        top: halfW,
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
          <p className="hall3d__hint">Ziehen zum Drehen · Boden = Oknal EG-Grundriss</p>
        </div>

        <aside className="hall3d__refs" aria-label="Referenz Plan und Video">
          <figure className="hall3d__ref">
            <figcaption>Grundriss EG</figcaption>
            <img src={floorPlanUrl} alt="Oknal Halle EG Grundriss" />
          </figure>
          <figure className="hall3d__ref">
            <figcaption>Video-Frame</figcaption>
            <video src={videoUrl} muted playsInline autoPlay loop preload="metadata" />
          </figure>
          <p className="hall3d__ref-note">
            Wände am Grundriss ausrichten — Video nur Referenz (Probelauf).
          </p>
        </aside>
      </div>
    </div>
  )
}
