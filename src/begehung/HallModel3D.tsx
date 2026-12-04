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

export type RoomOverride = {
  lengthM: number
  widthM: number
  heightM?: number
  label?: string
}

type HallModel3DProps = {
  pins: BegehungPin[]
  selectedId: string | null
  onSelect: (id: string) => void
  statusText: string
  floorPlanUrl?: string
  videoUrl?: string
  initialProfile?: RoomProfileId
  videoIsTestClip?: boolean
  /** Einfache UI: großer Viewport, Video als Thumbnail, Regler eingeklappt */
  compact?: boolean
  /** Wenn gesetzt: feste Raummaße statt Flur/Halle-Profile (z. B. 9×4 m) */
  roomOverride?: RoomOverride | null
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

export function HallModel3D({
  pins,
  selectedId,
  onSelect,
  statusText,
  floorPlanUrl = HALL_METRICS.floorPlanUrl,
  videoUrl = HALL_METRICS.videoUrl,
  initialProfile = 'halle',
  videoIsTestClip = false,
  compact = false,
  roomOverride = null,
}: HallModel3DProps) {
  const [yaw, setYaw] = useState(-22)
  const [pitch, setPitch] = useState(68)
  const [align, setAlign] = useState<AlignState>(DEFAULT_ALIGN)
  const [profile, setProfile] = useState<RoomProfileId>(initialProfile)
  const drag = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null)

  useEffect(() => {
    setProfile(initialProfile)
  }, [initialProfile])

  const metrics = useMemo(() => {
    if (roomOverride) {
      return {
        id: 'custom' as const,
        label: roomOverride.label ?? `Raum ${roomOverride.lengthM} × ${roomOverride.widthM} m`,
        lengthM: roomOverride.lengthM,
        widthM: roomOverride.widthM,
        heightM: roomOverride.heightM ?? 2.8,
        note: 'aus Maßen erzeugt',
      }
    }
    return ROOM_PROFILES[profile]
  }, [roomOverride, profile])

  const size = useMemo(() => {
    const ratio = metrics.lengthM / metrics.widthM
    const base = roomOverride ? 480 : profile === 'flur' ? 420 : 560
    const lengthPx = Math.round((base * align.scale * align.lengthTune) / 10000)
    const widthPx = Math.max(48, Math.round(((base / ratio) * align.scale * align.widthTune) / 10000))
    const heightPx = Math.round((metrics.heightM / metrics.widthM) * widthPx)
    return { lengthPx, widthPx, heightPx }
  }, [metrics, align.scale, align.lengthTune, align.widthTune, profile, roomOverride])

  const onPointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if ((e.target as HTMLElement).closest('.hall-pin, .hall3d__controls, .hall3d__profiles, details'))
        return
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
  const showPlanFloor = Boolean(roomOverride) || profile === 'halle'

  const controls = (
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
        Reset
      </button>
    </div>
  )

  return (
    <div className={compact ? 'hall3d hall3d--compact' : 'hall3d'} aria-label="3D-Raummodell">
      <p className="hall3d__mismatch hall3d__mismatch--one" role="note">
        {statusText}
      </p>

      {roomOverride ? (
        <div className="hall3d__profiles" role="group" aria-label="Raum-Profil">
          <button type="button" className="hall3d__profile is-active" disabled>
            <strong>{metrics.label}</strong>
            <span>
              {metrics.lengthM} × {metrics.widthM} m
            </span>
          </button>
        </div>
      ) : (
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
                  {p.lengthM} × {p.widthM} m
                </span>
              </button>
            )
          })}
        </div>
      )}

      <div
        className="hall3d__stage hall3d__stage--solo"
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
        <p className="hall3d__hint">Ziehen zum Drehen · {metrics.label}</p>
      </div>

      <div className="hall3d__thumb-row">
        <figure className="hall3d__thumb">
          <figcaption>Video</figcaption>
          <video src={videoUrl} muted playsInline controls preload="metadata" />
          {videoIsTestClip ? <span>Testclip (kein Hallen-Rundgang)</span> : null}
        </figure>
        {showPlanFloor ? (
          <figure className="hall3d__thumb">
            <figcaption>Plan</figcaption>
            <img src={floorPlanUrl} alt={metrics.label} />
          </figure>
        ) : null}
      </div>

      <details className="hall3d__fine">
        <summary>Feinabstimmung</summary>
        <div className="hall3d__controls">{controls}</div>
      </details>
    </div>
  )
}
