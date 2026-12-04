import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  HALL_METRICS,
  PIN_KIND_META,
  ROOM_PROFILES,
  type BegehungPin,
  type RoomProfileId,
} from './pins'

type HallModel3DProps = {
  pins: BegehungPin[]
  selectedId: string | null
  onSelect: (id: string) => void
  statusText: string
  floorPlanUrl?: string
  videoUrl?: string
  /** Startprofil: flur bei flur-test, sonst halle */
  initialProfile?: RoomProfileId
  videoIsTestClip?: boolean
}

type AlignState = {
  rotation: number
  offsetX: number
  offsetY: number
  scale: number
  lengthTune: number
  widthTune: number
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

/** Perspektivisches Volumen + ehrlicher Probelauf-Hinweis + Profil-Umschalter. */
export function HallModel3D({
  pins,
  selectedId,
  onSelect,
  statusText,
  floorPlanUrl = HALL_METRICS.floorPlanUrl,
  videoUrl = HALL_METRICS.videoUrl,
  initialProfile = 'halle',
  videoIsTestClip = false,
}: HallModel3DProps) {
  const [yaw, setYaw] = useState(-22)
  const [pitch, setPitch] = useState(68)
  const [align, setAlign] = useState<AlignState>(DEFAULT_ALIGN)
  const [profile, setProfile] = useState<RoomProfileId>(initialProfile)
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  useEffect(() => {
    setProfile(initialProfile)
  }, [initialProfile])

  const metrics = ROOM_PROFILES[profile]

  const size = useMemo(() => {
    const ratio = metrics.lengthM / metrics.widthM
    const base = profile === 'flur' ? 420 : 560
    const lengthPx = Math.round((base * align.scale * align.lengthTune) / 10000)
    const widthPx = Math.max(48, Math.round(((base / ratio) * align.scale * align.widthTune) / 10000))
    const heightPx = Math.round((metrics.heightM / metrics.widthM) * widthPx)
    return { lengthPx, widthPx, heightPx }
  }, [metrics, align.scale, align.lengthTune, align.widthTune, profile])

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('.hall-pin, .hall3d__controls, .hall3d__profiles')) return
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
  const showPlanFloor = profile === 'halle'

  return (
    <div className="hall3d" aria-label="3D-Raummodell Probelauf">
      <div className="hall3d__status" role="status">
        {statusText}
      </div>

      <div className="hall3d__mismatch" role="note">
        Probelauf: Testclip ist kein Hallen-Rundgang — Modell folgt Plan-Maßen; echtes Raum-Video nötig
        für bündigen Abgleich.
      </div>

      <div className="hall3d__profiles" role="group" aria-label="Raum-Profil">
        {(Object.keys(ROOM_PROFILES) as RoomProfileId[]).map((id) => {
          const p = ROOM_PROFILES[id]
          return (
            <button
              key={id}
              type="button"
              className={profile === id ? 'hall3d__profile is-active' : 'hall3d__profile'}
              onClick={() => setProfile(id)}
            >
              <strong>{p.label}</strong>
              <span>
                {p.lengthM} × {p.widthM} × {p.heightM} m · {p.note}
              </span>
            </button>
          )
        })}
      </div>

      {videoIsTestClip && profile === 'halle' ? (
        <p className="hall3d__warn">
          Aktuell: Halle Oknal-Profil, aber Video ist <code>flur-test.mp4</code> (winziger Testclip) —
          Wände passen bewusst nicht 1:1.
        </p>
      ) : null}
      {profile === 'flur' ? (
        <p className="hall3d__align">
          Flur-Profil aktiv (schmal/hoch) — näher am Testclip, nicht am Oknal-Hallenplan.
        </p>
      ) : (
        <p className="hall3d__align">
          Halle Oknal {metrics.lengthM} m × {metrics.widthM} m — Boden = EG-Grundriss.
        </p>
      )}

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
              value={align.planOpacity}
              onChange={(e) => setAlignField('planOpacity', Number(e.target.value))}
            />
          </label>
          <button type="button" className="btn btn--ghost" onClick={() => setAlign(DEFAULT_ALIGN)}>
            Reset Ausrichtung
          </button>
        </div>
      </section>

      <div className="hall3d__split">
        <aside className="hall3d__video-pane" aria-label="Video-Referenz groß">
          <h3>Video-Frame (Referenz)</h3>
          <video src={videoUrl} muted playsInline controls autoPlay loop preload="metadata" />
          <p>
            {videoIsTestClip
              ? 'flur-test.mp4 — kein Hallen-Rundgang (Testclip ~5 KB).'
              : 'Begehungsvideo als visuelle Referenz.'}
          </p>
        </aside>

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
              } as CSSProperties
            }
          >
            <div className="hall3d__room">
              <div
                className={
                  showPlanFloor
                    ? 'hall3d__face hall3d__face--floor hall3d__face--plan'
                    : 'hall3d__face hall3d__face--floor'
                }
                style={{
                  width: lengthPx,
                  height: widthPx,
                  backgroundImage: showPlanFloor
                    ? `linear-gradient(rgba(7,24,32,${planFade}), rgba(7,24,32,${planFade})), url(${floorPlanUrl})`
                    : undefined,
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
          <p className="hall3d__hint">
            3D: {metrics.label} · Ziehen zum Drehen · Side-by-side mit Video
          </p>
        </div>
      </div>
    </div>
  )
}
