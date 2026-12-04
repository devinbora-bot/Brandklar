import { useMemo, useRef, useState, type CSSProperties, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { DEMO_PINS, PIN_KIND_META, type BegehungPin } from '../begehung/pins'
import { Shell } from '../components/Shell'

type UploadSlot = {
  name: string
  sizeLabel: string
  sourcePath?: string
} | null

type Phase = 'upload' | 'merging' | 'ready'

/** Served from public/Brandklar/videos — Kopie auch auf Desktop */
const BRANDKLAR_DEMO_VIDEO = {
  url: '/Brandklar/videos/flur-test.mp4',
  name: 'flur-test.mp4',
  desktopPath: '~/Desktop/flur-test.mp4',
  uploadFolderPath: '~/Desktop/Brandklar-Upload/flur-test.mp4',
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

/** Probelauf: Pins „aus“ Video/Plan — Mock, leicht angereichert */
function pinsFromProbeRun(videoName: string, planName: string): BegehungPin[] {
  return DEMO_PINS.map((pin, i) => ({
    ...pin,
    location: `${pin.location} · erkannt aus ${i % 2 === 0 ? `Video (${videoName})` : `Plan (${planName})`}`,
    ocrCropLabel: `${pin.ocrCropLabel} · Probelauf-Merge`,
  }))
}

export function BegehungPage() {
  const navigate = useNavigate()
  const videoRef = useRef<HTMLInputElement>(null)
  const planRef = useRef<HTMLInputElement>(null)

  const [video, setVideo] = useState<UploadSlot>(null)
  const [plan, setPlan] = useState<UploadSlot>(null)
  const [phase, setPhase] = useState<Phase>('upload')
  const [mergeProgress, setMergeProgress] = useState(0)
  const [pins, setPins] = useState<BegehungPin[]>(DEMO_PINS)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [mergeNote, setMergeNote] = useState<string | null>(null)
  const [loadingDemo, setLoadingDemo] = useState(false)

  const selected = useMemo(
    () => pins.find((p) => p.id === selectedId) ?? null,
    [pins, selectedId],
  )

  const canMerge = Boolean(video && plan && phase !== 'merging')

  function onVideo(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setVideo({ name: file.name, sizeLabel: formatSize(file.size) })
    if (phase === 'ready') {
      setPhase('upload')
      setSelectedId(null)
      setMergeNote(null)
    }
  }

  function onPlan(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setPlan({ name: file.name, sizeLabel: formatSize(file.size) })
    if (phase === 'ready') {
      setPhase('upload')
      setSelectedId(null)
      setMergeNote(null)
    }
  }

  async function fetchAsFile(url: string, name: string, mime: string): Promise<File> {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`Datei nicht geladen: ${url}`)
    const blob = await res.blob()
    return new File([blob], name, { type: mime || blob.type })
  }

  /** Echtes Feldvideo aus Brandklar-Medien (flur-test) + Oknal-Plan */
  async function loadBrandklarFolderDemo() {
    setLoadingDemo(true)
    setMergeNote(null)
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
      setPhase('upload')
      setSelectedId(null)
      setMergeNote(
        `Demo-Video aus Brandklar-Ordner: ${BRANDKLAR_DEMO_VIDEO.name} (${BRANDKLAR_DEMO_VIDEO.desktopPath}). Plan: ${BRANDKLAR_DEMO_PLAN.name}. Jetzt „Zusammenführen“.`,
      )
    } catch (err) {
      setMergeNote(
        err instanceof Error
          ? err.message
          : 'Demo-Video konnte nicht geladen werden.',
      )
    } finally {
      setLoadingDemo(false)
    }
  }

  function loadDemoFiles() {
    void loadBrandklarFolderDemo()
  }

  function startMerge() {
    if (!video || !plan) return
    setPhase('merging')
    setMergeProgress(8)
    setSelectedId(null)
    setMergeNote(null)

    const steps = [22, 45, 68, 88, 100]
    let i = 0
    const tick = () => {
      setMergeProgress(steps[i] ?? 100)
      i += 1
      if (i < steps.length) {
        window.setTimeout(tick, 420)
        return
      }
      const next = pinsFromProbeRun(video.name, plan.name)
      setPins(next)
      setSelectedId(next[0]?.id ?? null)
      setPhase('ready')
      setMergeNote(
        `Probelauf-Merge fertig: ${next.length} Pins aus Video „${video.name}“ und Plan „${plan.name}“ (Mock).`,
      )
    }
    window.setTimeout(tick, 350)
  }

  function resetProbe() {
    setVideo(null)
    setPlan(null)
    setPhase('upload')
    setMergeProgress(0)
    setPins(DEMO_PINS)
    setSelectedId(null)
    setMergeNote(null)
    if (videoRef.current) videoRef.current.value = ''
    if (planRef.current) planRef.current.value = ''
  }

  return (
    <Shell step="scan">
      <div className="scan-toolbar">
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
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/kundenportal')}>
            Portal
          </button>
        </div>
      </div>

      <section className="probe-panel" aria-label="Probelauf Upload">
        <div className="probe-panel__head">
          <h2>Probelauf ohne Vor-Ort-App</h2>
          <p>
            Video der Begehung und Grundrissplan hochladen, dann zusammenführen — Mock erzeugt das
            Gitter-Modell mit klickbaren Pins.
          </p>
        </div>

        <div className="probe-uploads">
          <div className="probe-upload">
            <label htmlFor="probe-video">1. Begehungsvideo</label>
            <input
              id="probe-video"
              ref={videoRef}
              type="file"
              accept="video/*,.mp4,.mov,.webm"
              onChange={onVideo}
            />
            <button type="button" className="btn btn--ghost" onClick={() => videoRef.current?.click()}>
              Video wählen…
            </button>
            <button
              type="button"
              className="btn btn--primary"
              disabled={loadingDemo}
              onClick={() => void loadBrandklarFolderDemo()}
            >
              {loadingDemo ? 'Lädt…' : 'Demo-Video aus Brandklar-Ordner'}
            </button>
            <span className="probe-upload__file">
              {video
                ? `${video.name} · ${video.sizeLabel}${video.sourcePath ? ` · ${video.sourcePath}` : ''}`
                : 'Noch kein Video — Desktop: flur-test.mp4'}
            </span>
          </div>

          <div className="probe-upload">
            <label htmlFor="probe-plan">2. Grundrissplan</label>
            <input
              id="probe-plan"
              ref={planRef}
              type="file"
              accept="image/*,.pdf,.png,.jpg,.jpeg"
              onChange={onPlan}
            />
            <button type="button" className="btn btn--ghost" onClick={() => planRef.current?.click()}>
              Plan wählen…
            </button>
            <span className="probe-upload__file">
              {plan ? `${plan.name} · ${plan.sizeLabel}` : 'Noch kein Plan'}
            </span>
          </div>
        </div>

        <div className="probe-actions">
          <button
            type="button"
            className="btn btn--primary"
            disabled={!canMerge}
            onClick={startMerge}
          >
            {phase === 'merging' ? `Zusammenführen… ${mergeProgress}%` : 'Zusammenführen'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={loadingDemo}
            onClick={loadDemoFiles}
          >
            Demo-Video + Plan laden
          </button>
          <button type="button" className="btn btn--ghost" onClick={resetProbe}>
            Zurücksetzen
          </button>
        </div>
        <p className="demo-note" style={{ marginTop: 4 }}>
          Datei-Picker / Desktop: <code>flur-test.mp4</code> unter{' '}
          <code>/home/ubuntu/Desktop/</code> und{' '}
          <code>/home/ubuntu/Desktop/Brandklar-Upload/</code> · App-URL{' '}
          <code>{BRANDKLAR_DEMO_VIDEO.url}</code>
        </p>

        {phase === 'merging' ? (
          <div className="probe-progress" role="status" aria-live="polite">
            <div className="probe-progress__bar" style={{ width: `${mergeProgress}%` }} />
            <span>Video + Plan → Gitter-Modell (Probelauf-Mock)…</span>
          </div>
        ) : null}

        {mergeNote ? <p className="demo-note">{mergeNote}</p> : null}
      </section>

      <div className="scan-layout">
        <section className="scan-viewport" aria-label="3D-Scan Viewport">
          <div className="scan-viewport__chrome">
            <span>Brandklar Scan</span>
            <span className="scan-viewport__live">
              {phase === 'ready' ? 'PROBELAUF · MERGED' : phase === 'merging' ? 'MERGE…' : 'WARTE AUF MERGE'}
            </span>
          </div>

          <div className={phase === 'ready' ? 'scan-stage' : 'scan-stage is-dimmed'}>
            <div className="scan-world" aria-hidden>
              <div className="scan-world__floor" />
              <div className="scan-world__wall scan-world__wall--back" />
              <div className="scan-world__wall scan-world__wall--left" />
              <div className="scan-world__wall scan-world__wall--right" />
              <div className="scan-world__ceiling" />
              <div className="scan-world__box scan-world__box--a" />
              <div className="scan-world__box scan-world__box--b" />
            </div>

            {phase === 'ready'
              ? pins.map((pin) => {
                  const meta = PIN_KIND_META[pin.kind]
                  const active = pin.id === selectedId
                  return (
                    <button
                      key={pin.id}
                      type="button"
                      className={active ? 'scan-pin is-active' : 'scan-pin'}
                      style={
                        {
                          left: `${pin.x}%`,
                          top: `${pin.y}%`,
                          '--pin': meta.color,
                          '--pin-accent': meta.accent,
                          zIndex: 10 + pin.z + (active ? 20 : 0),
                        } as CSSProperties
                      }
                      onClick={() => setSelectedId(pin.id)}
                      aria-pressed={active}
                      aria-label={`${pin.label} auswählen`}
                    >
                      <span className="scan-pin__dot">
                        <span className="scan-pin__code">{meta.short}</span>
                      </span>
                      <span className="scan-pin__label">{pin.label}</span>
                    </button>
                  )
                })
              : null}

            {phase !== 'ready' ? (
              <div className="scan-empty">
                <strong>
                  {phase === 'merging' ? 'Zusammenführen…' : 'Noch kein Merge'}
                </strong>
                <span>
                  {phase === 'merging'
                    ? 'Pins werden aus Video und Plan abgeleitet (Mock).'
                    : 'Video + Plan wählen und „Zusammenführen“ tippen.'}
                </span>
              </div>
            ) : null}

            <div className="scan-tools" aria-hidden>
              <span />
              <span />
              <span />
            </div>
          </div>

          <ul className="scan-legend" aria-label="Bauteil-Typen">
            {(phase === 'ready' ? pins : DEMO_PINS).map((pin) => (
              <li key={`leg-${pin.id}`}>
                <i style={{ background: PIN_KIND_META[pin.kind].color }} />
                {pin.label}
              </li>
            ))}
          </ul>
        </section>

        <aside className="scan-side" aria-label="Detail und OCR">
          {phase === 'ready' && selected ? (
            <>
              <section className="scan-panel">
                <h2>Information</h2>
                <p className="scan-panel__title">{selected.label}</p>
                <dl className="scan-panel__dl">
                  <div>
                    <dt>Typ</dt>
                    <dd>{selected.label}</dd>
                  </div>
                  <div>
                    <dt>Ort</dt>
                    <dd>{selected.location}</dd>
                  </div>
                  <div>
                    <dt>Wartung</dt>
                    <dd>
                      Letzte: {selected.maintenanceLast}
                      <br />
                      Nächste: {selected.maintenanceNext}
                    </dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>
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
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="scan-panel scan-panel--ocr">
                <h2>OCR Scanner</h2>
                <p className="scan-panel__hint">{selected.ocrCropLabel}</p>
                <div className="scan-ocr" role="img" aria-label="OCR-Demo Plakette">
                  <div className="scan-ocr__plate">
                    <span className="scan-ocr__brand">BRANDKLAR · PROBELAUF</span>
                    <span className="scan-ocr__box">{selected.ocrText}</span>
                  </div>
                </div>
                <p className="demo-note" style={{ marginBottom: 0 }}>
                  Probelauf-OCR — später echte Vor-Ort-App.
                </p>
              </section>
            </>
          ) : (
            <section className="scan-panel">
              <h2>Information</h2>
              <p className="section-lead">
                {phase === 'merging'
                  ? 'Merge läuft — gleich sind die Pins klickbar.'
                  : 'Nach dem Zusammenführen Pins antippen für Ort, Typ, Wartung und OCR.'}
              </p>
            </section>
          )}
        </aside>
      </div>
    </Shell>
  )
}
