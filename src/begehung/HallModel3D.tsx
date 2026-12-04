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

type AlignState = {
  /** Extra Z-Drehung in ° (bündig zu Plan/Video) */
  rotation: number
  offsetX: number
  offsetY: number
  /** Gesamtmaßstab % */
  scale: number
  /** Länge-Feinjustage % (X-Achse) */
  lengthTune: number
  /** Breite-Feinjustage % (Z-Achse) */
  widthTune: number
  /** Transparenz Boden-Plan 0–100 */
  planOpacity: number
}

const DEFAULT_ALIGN: AlignState = {
  rotation: 0,
  offsetX: 0,
  offsetY: 0,
  scale: 100,
  lengthTune: 100,
  widthTune: 100,
  planOpacity: 72,
}

/** Perspektivisches Hallen-Volumen am Oknal-Grundriss (CSS 3D) + Ausricht-Regler. */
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
  const [align, setAlign] = useState<AlignState>(DEFAULT_ALIGN)
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  const size = useMemo(() => {
    const ratio = HALL_METRICS.lengthM / HALL_METRICS.widthM
    const baseLength = 560
    const lengthPx = Math.round((baseLength * align.scale * align.lengthTune) / 10000)
    const widthPx = Math.round(((baseLength / ratio) * align.scale * align.widthTune) / 10000)
    const heightPx = Math.round((HALL_METRICS.heightM / HALL_METRICS.widthM) * widthPx)
    return { lengthPx, widthPx, heightPx }
  }, [align.scale, align.lengthTune, align.widthTune])

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('.hall-pin, .hall3d__controls')) return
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

  function setAlignField<K extends keyof AlignState>(key: K, value: number) {
    setAlign((prev) => ({ ...prev, [key]: value }))
  }

  const { lengthPx, widthPx, heightPx } = size
  const halfL = lengthPx / 2
  const halfW = widthPx / 2
  const offsetXPx = (align.offsetX / 100) * lengthPx
  const offsetYPx = (align.offsetY / 100) * widthPx
  const planFade = Math.max(0, Math.min(1, 1 - align.planOpacity / 100))
  const totalYaw = yaw + align.rotation

  return (
    <div className="hall3d" aria-label="3D-Hallenmodell Oknal EG">
      <div className="hall3d__status" role="status">
        {statusText}
      </div>
      <p className="hall3d__align">
        Ausrichtung Probelauf: Wände am Grundriss · Halle {HALL_METRICS.lengthM} m ×{' '}
        {HALL_METRICS.widthM} m (Konzept)
      </p>

      <section className="hall3d__controls" aria-label="Ausrichtung Probelauf">
        <h3>Ausrichtung (Probelauf)</h3>
        <div className="hall3d__controls-grid">
          <label>
            <span>
              Drehung <strong>{align.rotation}°</strong>
            </span>
            <input
              type="range"
              min={-180}
              max={180}
              step={1}
              value={align.rotation}
              onChange={(e) => setAlignField('rotation', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Versatz X <strong>{align.offsetX}%</strong>
            </span>
            <input
              type="range"
              min={-40}
              max={40}
              step={1}
              value={align.offsetX}
              onChange={(e) => setAlignField('offsetX', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Versatz Y <strong>{align.offsetY}%</strong>
            </span>
            <input
              type="range"
              min={-40}
              max={40}
              step={1}
              value={align.offsetY}
              onChange={(e) => setAlignField('offsetY', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Maßstab <strong>{align.scale}%</strong>
            </span>
            <input
              type="range"
              min={60}
              max={140}
              step={1}
              value={align.scale}
              onChange={(e) => setAlignField('scale', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Länge <strong>{align.lengthTune}%</strong>
            </span>
            <input
              type="range"
              min={70}
              max={130}
              step={1}
              value={align.lengthTune}
              onChange={(e) => setAlignField('lengthTune', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Breite <strong>{align.widthTune}%</strong>
            </span>
            <input
              type="range"
              min={70}
              max={130}
              step={1}
              value={align.widthTune}
              onChange={(e) => setAlignField('widthTune', Number(e.target.value))}
            />
          </label>
          <label>
            <span>
              Boden-Plan <strong>{align.planOpacity}%</strong>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={align.planOpacity}
              onChange={(e) => setAlignField('planOpacity', Number(e.target.value))}
            />
          </label>
          <button type="button" className="btn btn--ghost" onClick={() => setAlign(DEFAULT_ALIGN)}>
            Reset Ausrichtung
          </button>
        </div>
      </section>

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
                transform: `translate3d(${offsetXPx}px, ${offsetYPx}px, 0) rotateX(${pitch}deg) rotateZ(${totalYaw}deg)`,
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
                  backgroundImage: `linear-gradient(rgba(7,24,32,${planFade}), rgba(7,24,32,${planFade})), url(${floorPlanUrl})`,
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
                        transform: `translate3d(${x}px, ${-y}px, ${z}px) rotateX(-90deg) rotateZ(${-totalYaw}deg)`,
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
          <p className="hall3d__hint">Ziehen zum Drehen · Regler = Ausrichtung zu Plan/Video</p>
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
            Mit Reglern bündig zu Plan/Video stellen (Probelauf).
          </p>
        </aside>
      </div>
    </div>
  )
}
