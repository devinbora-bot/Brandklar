import { useMemo, useRef, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { HallModel3D } from '../begehung/HallModel3D'
import {
  DEMO_PINS,
  PIN_KIND_META,
  defaultProfileForVideo,
  type BegehungPin,
} from '../begehung/pins'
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

function pinsFromProbeRun(videoName: string, planName: string): BegehungPin[] {
  return DEMO_PINS.map((pin, i) => ({
    ...pin,
    location: `${pin.location} · ${i % 2 === 0 ? `Video (${videoName})` : `Plan (${planName})`}`,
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

  const selected = useMemo(
    () => pins.find((p) => p.id === selectedId) ?? null,
    [pins, selectedId],
  )

  function onVideo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setVideo({ name: file.name, sizeLabel: formatSize(file.size) })
    setModelReady(false)
    setError(null)
  }

  function onPlan(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPlan({ name: file.name, sizeLabel: formatSize(file.size) })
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
      const next = pinsFromProbeRun(video.name, plan.name)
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
        setError('Bitte einen Grundriss wählen oder Demo laden.')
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
        ) : null}

        {step === 2 ? (
          <section className="scan-card" aria-label="Schritt 2 Grundriss">
            <h2>2 · Grundriss</h2>
            <p className="scan-card__lead">Plan hochladen — Modell folgt den Plan-Maßen.</p>
            <input
              ref={planRef}
              id="probe-plan"
              type="file"
              accept="image/*,.pdf,.png,.jpg,.jpeg"
              hidden
              onChange={onPlan}
            />
            <div className="scan-card__file">
              {plan ? (
                <strong>
                  {plan.name} · {plan.sizeLabel}
                </strong>
              ) : (
                <span>Noch kein Plan</span>
              )}
            </div>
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
                  statusText="Probelauf: Testclip ≠ Hallen-Rundgang — echtes Raum-Video für bündigen Abgleich nötig."
                  floorPlanUrl="/Brandklar/vorschau/halle-eg.png"
                  videoUrl="/Brandklar/videos/flur-test.mp4"
                  initialProfile={defaultProfileForVideo(video?.name)}
                  videoIsTestClip={Boolean(video?.name && /flur-test/i.test(video.name))}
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
