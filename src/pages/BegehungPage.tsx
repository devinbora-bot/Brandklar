import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { HallModel3D } from '../begehung/HallModel3D'
import {
  DEFAULT_PLAN_DIMS,
  floorPlanSvgDataUrl,
  formatPlanFileName,
  parsePlanDims,
  type FloorPlanDims,
} from '../begehung/generateFloorPlan'
import {
  DEMO_PINS,
  PIN_KIND_META,
  defaultProfileForVideo,
  type BegehungPin,
} from '../begehung/pins'
import { VideoSpeechDemo } from '../begehung/VideoSpeechDemo'
import { Shell } from '../components/Shell'

type UploadSlot = {
  name: string
  sizeLabel: string
  sourcePath?: string
} | null

type WizardStep = 1 | 2 | 3

const BRANDKLAR_DEMO_VIDEO = {
  url: '/Brandklar/videos/flur-test.mp4',
  name: 'flur-test.mp4',
  desktopPath: '~/Desktop/flur-test.mp4',
}

const BRANDKLAR_DEMO_PLAN = {
  url: '/Brandklar/videos/grundriss-halle-eg.pdf',
  name: 'grundriss-halle-eg.pdf',
  desktopPath: '~/Desktop/Brandklar-Upload/grundriss-halle-eg.pdf',
}

function statusLabel(s: BegehungPin['status']) {
  if (s === 'ok') return 'In Ordnung'
  if (s === 'faellig') return 'Prüfung fällig'
  return 'Überfällig'
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function pinsFromProbeRun(videoName: string, planName: string, dims?: FloorPlanDims | null): BegehungPin[] {
  const roomLabel = dims
    ? `Raum ${dims.lengthM} × ${dims.widthM} m`
    : 'Halle EG'
  return DEMO_PINS.map((pin, i) => ({
    ...pin,
    location: `${roomLabel} · ${pin.location.split('·').slice(1).join('·').trim() || pin.location} · ${
      i % 2 === 0 ? `Video (${videoName})` : `Plan (${planName})`
    }`,
    ocrCropLabel: `${pin.ocrCropLabel} · Probelauf`,
  }))
}

export function BegehungPage() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLInputElement>(null)
  const planRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState<WizardStep>(1)
  const [video, setVideo] = useState<UploadSlot>(null)
  const [plan, setPlan] = useState<UploadSlot>(null)
  const [building, setBuilding] = useState(false)
  const [modelReady, setModelReady] = useState(false)
  const [pins, setPins] = useState<BegehungPin[]>(DEMO_PINS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lengthInput, setLengthInput] = useState(String(DEFAULT_PLAN_DIMS.lengthM))
  const [widthInput, setWidthInput] = useState(String(DEFAULT_PLAN_DIMS.widthM))
  const [generatedPlanUrl, setGeneratedPlanUrl] = useState<string | null>(null)
  const [roomDims, setRoomDims] = useState<FloorPlanDims | null>(null)
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string>(BRANDKLAR_DEMO_VIDEO.url)

  const selected = useMemo(
    () => pins.find((p) => p.id === selectedId) ?? null,
    [pins, selectedId],
  )

  useEffect(() => {
    return () => {
      if (videoPreviewUrl.startsWith('blob:')) URL.revokeObjectURL(videoPreviewUrl)
    }
  }, [videoPreviewUrl])

  function onVideo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setVideo({ name: file.name, sizeLabel: formatSize(file.size) })
    const nextUrl = URL.createObjectURL(file)
    setVideoPreviewUrl((prev) => {
      if (prev.startsWith('blob:')) URL.revokeObjectURL(prev)
      return nextUrl
    })
    setModelReady(false)
    setError(null)
  }

  function onPlan(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPlan({ name: file.name, sizeLabel: formatSize(file.size) })
    setGeneratedPlanUrl(null)
    setRoomDims(null)
    setModelReady(false)
    setError(null)
  }

  function generatePlanFromDims() {
    const dims = parsePlanDims(lengthInput, widthInput)
    if (!dims) {
      setError('Bitte gültige Länge und Breite in Metern eingeben (z. B. 9 und 4).')
      return
    }
    const url = floorPlanSvgDataUrl(dims)
    const name = formatPlanFileName(dims)
    setGeneratedPlanUrl(url)
    setRoomDims(dims)
    setPlan({
      name,
      sizeLabel: 'SVG · aus Maßen',
      sourcePath: `erzeugt ${dims.lengthM}×${dims.widthM} m`,
    })
    setModelReady(false)
    setError(null)
  }

  async function fetchAsFile(url: string, name: string, mime: string): Promise<File> {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Datei nicht geladen: ${url}`)
    const blob = await res.blob()
    return new File([blob], name, { type: mime || blob.type })
  }

  async function loadDemo() {
    setLoadingDemo(true)
    setError(null)
    try {
      const videoFile = await fetchAsFile(
        BRANDKLAR_DEMO_VIDEO.url,
        BRANDKLAR_DEMO_VIDEO.name,
        'video/mp4',
      )
      const planFile = await fetchAsFile(
        BRANDKLAR_DEMO_PLAN.url,
        BRANDKLAR_DEMO_PLAN.name,
        'application/pdf',
      )
      setVideo({
        name: videoFile.name,
        sizeLabel: formatSize(videoFile.size),
        sourcePath: BRANDKLAR_DEMO_VIDEO.desktopPath,
      })
      setPlan({
        name: planFile.name,
        sizeLabel: formatSize(planFile.size),
        sourcePath: BRANDKLAR_DEMO_PLAN.desktopPath,
      })
      setVideoPreviewUrl((prev) => {
        if (prev.startsWith('blob:')) URL.revokeObjectURL(prev)
        return BRANDKLAR_DEMO_VIDEO.url
      })
      setGeneratedPlanUrl(null)
      setRoomDims(null)
      setModelReady(false)
      setStep(1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo konnte nicht geladen werden.')
    } finally {
      setLoadingDemo(false)
    }
  }

  function buildModel() {
    if (!video || !plan) return
    setBuilding(true)
    setSelectedId(null)
    window.setTimeout(() => {
      const next = pinsFromProbeRun(video.name, plan.name, roomDims)
      setPins(next)
      setSelectedId(next[0]?.id ?? null)
      setModelReady(true)
      setBuilding(false)
      setStep(3)
    }, 700)
  }

  function goNext() {
    if (step === 1) {
      if (!video) {
        setError('Bitte zuerst ein Video wählen oder Demo laden.')
        return
      }
      setError(null)
      setStep(2)
      return
    }
    if (step === 2) {
      if (!plan) {
        setError('Grundriss aus Maßen erzeugen oder Plan wählen.')
        return
      }
      setError(null)
      buildModel()
    }
  }

  function goBack() {
    setError(null)
    if (step === 2) setStep(1)
    else if (step === 3) setStep(2)
  }

  const floorPlanForModel = generatedPlanUrl ?? '/Brandklar/vorschau/halle-eg.png'
  const statusForModel = roomDims
    ? `Raum ${roomDims.lengthM} × ${roomDims.widthM} m — Grundriss aus Maßen · Video: ${video?.name ?? '—'}`
    : 'Probelauf: Testclip ≠ Hallen-Rundgang — echtes Raum-Video für bündigen Abgleich nötig.'

  return (
    <Shell step="scan">
      <div className="scan-simple">
        <header className="scan-simple__head">
          <div>
            <h1 className="section-title" style={{ marginBottom: 4 }}>
              3D-Begehung
            </h1>
            <p className="section-lead" style={{ margin: 0 }}>
              Probelauf — später echte Vor-Ort-App
            </p>
          </div>
          <div className="scan-toolbar__actions">
            <button type="button" className="btn btn--primary" onClick={() => navigate('/plan')}>
              2D-Plan öffnen
            </button>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => navigate('/protokoll?from=begehung')}
            >
              Protokoll erstellen
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/protokoll')}>
              Protokoll
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
              Akten
            </button>
          </div>
        </header>

        <ol className="scan-steps" aria-label="Schritte">
          <li className={step === 1 ? 'is-active' : step > 1 ? 'is-done' : undefined}>
            <span>1</span> Video
          </li>
          <li className={step === 2 ? 'is-active' : step > 2 ? 'is-done' : undefined}>
            <span>2</span> Grundriss
          </li>
          <li className={step === 3 ? 'is-active' : undefined}>
            <span>3</span> Modell
          </li>
        </ol>

        {error ? <p className="form-error">{error}</p> : null}

        {step === 1 ? (
          <>
            <section className="scan-card" aria-label="Schritt 1 Video">
              <h2>1 · Begehungsvideo</h2>
              <p className="scan-card__lead">Video der Begehung wählen — oder Demo laden.</p>
              <input
                ref={videoRef}
                id="probe-video"
                type="file"
                accept="video/*,.mp4,.mov,.webm"
                hidden
                onChange={onVideo}
              />
              <div className="scan-card__file">
                {video ? (
                  <strong>
                    {video.name} · {video.sizeLabel}
                  </strong>
                ) : (
                  <span>Noch kein Video</span>
                )}
              </div>
              <div className="scan-card__actions">
                <button type="button" className="btn btn--ghost" onClick={() => videoRef.current?.click()}>
                  Video wählen…
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={loadingDemo}
                  onClick={() => void loadDemo()}
                >
                  {loadingDemo ? 'Lädt…' : 'Demo laden'}
                </button>
                <button type="button" className="btn btn--primary" onClick={goNext}>
                  Weiter
                </button>
              </div>
            </section>

            <VideoSpeechDemo
              videoName={video?.name ?? null}
              videoUrl={videoPreviewUrl}
              onNeedVideo={() => setError('Bitte zuerst ein Video wählen oder Demo laden.')}
            />

            <div className="scan-cta-proto" role="region" aria-label="Protokoll aus Begehung">
              <p>
                <strong>Nach der Auswertung:</strong> aus Video-, Sprach- und Normen-Funden
                automatisch ein Begehungsprotokoll mit Mängeln und Fotos erzeugen — danach die
                Gefährdungsbeurteilung.
              </p>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => navigate('/protokoll?from=begehung')}
              >
                Protokoll erstellen
              </button>
            </div>
          </>
        ) : null}

        {step === 2 ? (
          <section className="scan-card" aria-label="Schritt 2 Grundriss">
            <h2>2 · Grundriss</h2>
            <p className="scan-card__lead">
              Kein Plan? Maße eingeben und Grundriss erzeugen — oder Datei wählen.
            </p>

            <div className="scan-dims">
              <label className="scan-dims__field">
                <span>Länge (m)</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  step={0.1}
                  inputMode="decimal"
                  value={lengthInput}
                  onChange={(e) => setLengthInput(e.target.value)}
                />
              </label>
              <label className="scan-dims__field">
                <span>Breite (m)</span>
                <input
                  type="number"
                  min={1}
                  max={200}
                  step={0.1}
                  inputMode="decimal"
                  value={widthInput}
                  onChange={(e) => setWidthInput(e.target.value)}
                />
              </label>
              <button type="button" className="btn btn--primary" onClick={generatePlanFromDims}>
                Grundriss aus Maßen erzeugen
              </button>
            </div>

            {generatedPlanUrl ? (
              <figure className="scan-plan-preview">
                <figcaption>
                  Vorschau · {roomDims ? `${roomDims.lengthM} × ${roomDims.widthM} m` : 'Plan'}
                </figcaption>
                <img src={generatedPlanUrl} alt="Erzeugter Grundriss" />
              </figure>
            ) : (
              <div className="scan-card__file">
                {plan ? (
                  <strong>
                    {plan.name} · {plan.sizeLabel}
                  </strong>
                ) : (
                  <span>Noch kein Plan — Maße erzeugen oder Datei wählen</span>
                )}
              </div>
            )}

            <input
              ref={planRef}
              id="probe-plan"
              type="file"
              accept="image/*,.pdf,.png,.jpg,.jpeg,.svg"
              hidden
              onChange={onPlan}
            />

            {video ? (
              <p className="demo-note" style={{ marginTop: 8 }}>
                Video: {video.name}
              </p>
            ) : null}

            <div className="scan-card__actions">
              <button type="button" className="btn btn--ghost" onClick={goBack}>
                Zurück
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => planRef.current?.click()}>
                Plan wählen…
              </button>
              <button
                type="button"
                className="btn btn--ghost"
                disabled={loadingDemo}
                onClick={() => void loadDemo()}
              >
                Demo laden
              </button>
              <button type="button" className="btn btn--primary" disabled={building} onClick={goNext}>
                {building ? 'Modell wird erstellt…' : 'Weiter · Modell'}
              </button>
            </div>
          </section>
        ) : null}

        {step === 3 ? (
          <section className="scan-card scan-card--model" aria-label="Schritt 3 Modell">
            <div className="scan-card__model-head">
              <h2>3 · Modell</h2>
              <div className="scan-card__actions">
                <button type="button" className="btn btn--ghost" onClick={goBack}>
                  Zurück
                </button>
                <button type="button" className="btn btn--primary" onClick={() => navigate('/plan')}>
                  2D-Plan öffnen
                </button>
                <button
                  type="button"
                  className="btn btn--ghost"
                  disabled={loadingDemo}
                  onClick={() => void loadDemo()}
                >
                  Demo laden
                </button>
              </div>
            </div>

            {!modelReady || building ? (
              <p className="section-lead">Modell wird erstellt…</p>
            ) : (
              <div className="scan-model-layout">
                <HallModel3D
                  pins={pins}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  statusText={statusForModel}
                  floorPlanUrl={floorPlanForModel}
                  videoUrl="/Brandklar/videos/flur-test.mp4"
                  initialProfile={roomDims ? 'halle' : defaultProfileForVideo(video?.name)}
                  videoIsTestClip={Boolean(video?.name && /flur-test/i.test(video.name))}
                  roomOverride={
                    roomDims
                      ? {
                          lengthM: roomDims.lengthM,
                          widthM: roomDims.widthM,
                          heightM: 2.8,
                          label: `Raum ${roomDims.lengthM} × ${roomDims.widthM} m`,
                        }
                      : null
                  }
                  compact
                />
                <aside className="scan-model-side">
                  {selected ? (
                    <div className="scan-panel">
                      <h2>Auswahl</h2>
                      <p className="scan-panel__title">{selected.label}</p>
                      <p className="demo-note">{selected.location}</p>
                      <span
                        className={
                          selected.status === 'ok'
                            ? 'badge badge--ok'
                            : selected.status === 'faellig'
                              ? 'badge badge--hinweis'
                              : 'badge badge--kritisch'
                        }
                      >
                        {statusLabel(selected.status)}
                      </span>
                    </div>
                  ) : (
                    <div className="scan-panel">
                      <h2>Auswahl</h2>
                      <p className="section-lead">Pin antippen.</p>
                    </div>
                  )}
                  <ul className="scan-legend" aria-label="Bauteile">
                    {pins.map((pin) => (
                      <li key={pin.id}>
                        <i style={{ background: PIN_KIND_META[pin.kind].color }} />
                        {pin.label}
                      </li>
                    ))}
                  </ul>
                </aside>
              </div>
            )}
          </section>
        ) : null}
      </div>
    </Shell>
  )
}
