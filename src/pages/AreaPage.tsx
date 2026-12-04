import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { demoArea, formatFileSize, mediaKindFromFile } from '../mockAnalysis'
import type { AreaMedia } from '../types'

function revokePreview(media: AreaMedia | null) {
  if (media?.previewUrl) URL.revokeObjectURL(media.previewUrl)
}

export function AreaPage() {
  const navigate = useNavigate()
  const { concept, area, setArea, folder } = useInspection()

  const canContinuePlans =
    area.name.trim().length > 0 && Boolean(area.plan) && Boolean(folder || area.video)
  const canContinueWithVideo =
    area.name.trim().length > 0 && Boolean(area.plan) && Boolean(area.video)

  function setPlan(file: File | null) {
    if (!file) return
    revokePreview(area.plan)
    const kind = mediaKindFromFile(file)
    const previewUrl =
      kind === 'image' || kind === 'pdf' ? URL.createObjectURL(file) : undefined
    const label =
      area.name.trim().length > 0 && !/plan/i.test(file.name)
        ? `${area.name.trim()} Plan${file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : ''}`
        : file.name
    setArea({
      ...area,
      plan: {
        fileName: label,
        sizeLabel: formatFileSize(file.size),
        kind,
        previewUrl,
      },
    })
  }

  function setVideo(file: File | null) {
    if (!file) return
    revokePreview(area.video)
    const label =
      area.name.trim().length > 0 && !/video/i.test(file.name)
        ? `${area.name.trim()} Video${file.name.includes('.') ? file.name.slice(file.name.lastIndexOf('.')) : ''}`
        : file.name
    setArea({
      ...area,
      video: {
        fileName: label,
        sizeLabel: formatFileSize(file.size),
        kind: 'video',
      },
      videoKind: 'upload',
    })
  }

  return (
    <Shell step="bereich">
      <h1 className="section-title">Bereich / Halle</h1>
      <p className="section-lead">
        Gebäudeplan und Begehungsvideo für{' '}
        <strong style={{ color: 'var(--text)' }}>{concept.objectName || 'dein Objekt'}</strong>{' '}
        verknüpfen — z.&nbsp;B. „Halle Oknal Plan“ mit Begehung.
      </p>

      {folder ? (
        <div className="link-banner" role="status" style={{ marginBottom: 16 }}>
          <strong>Aus Ordner</strong>
          <span>
            {area.plan?.fileName}
            {area.planSecondary ? ` · ${area.planSecondary.fileName}` : ''}
            {area.abnahmeLabel ? ` · ${area.abnahmeLabel}` : ''}
          </span>
        </div>
      ) : null}

      <div className="stack">
        <div className="field">
          <label htmlFor="areaName">Bereichsname</label>
          <input
            id="areaName"
            value={area.name}
            onChange={(e) => setArea({ ...area, name: e.target.value })}
            placeholder="z. B. Halle 1"
            autoComplete="off"
          />
        </div>

        <div className="pair-uploads">
          <div>
            <h2 className="subhead">Gebäudeplan</h2>
            <div className="upload-zone">
              <input
                type="file"
                accept="image/*,.pdf,application/pdf,.png,.jpg,.jpeg,.webp"
                aria-label="Gebäudeplan hochladen"
                onChange={(e) => setPlan(e.target.files?.[0] ?? null)}
              />
              <strong>Plan hochladen</strong>
              <p>Bild oder PDF des Hallenplans.</p>
            </div>
            {area.plan ? (
              <div className="file-meta" aria-live="polite">
                <strong>{area.plan.fileName}</strong>
                <span>
                  {area.plan.sizeLabel} · {area.plan.kind === 'pdf' ? 'PDF' : 'Bild'}
                </span>
                {area.plan.previewUrl ? (
                  <img
                    className="plan-thumb"
                    src={area.plan.previewUrl}
                    alt={`Vorschau ${area.plan.fileName}`}
                  />
                ) : null}
                {area.planSecondary ? (
                  <span style={{ marginTop: 8 }}>Zusatz: {area.planSecondary.fileName}</span>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <h2 className="subhead">Begehungsvideo</h2>
            <div className="upload-zone">
              <input
                type="file"
                accept="video/*,.mp4,.mov,.webm"
                aria-label="Video hochladen"
                onChange={(e) => setVideo(e.target.files?.[0] ?? null)}
              />
              <strong>Video hochladen</strong>
              <p>MP4, MOV oder WebM vom Rundgang.</p>
            </div>
            {area.video ? (
              <div className="file-meta" aria-live="polite">
                <strong>{area.video.fileName}</strong>
                <span>{area.video.sizeLabel} · Video</span>
              </div>
            ) : null}
          </div>
        </div>

        {area.plan && area.video ? (
          <div className="link-banner" role="status">
            <strong>Verknüpft</strong>
            <span>
              {area.plan.fileName} ↔ {area.video.fileName}
            </span>
          </div>
        ) : null}

        <div className="helper-row">
          <button
            type="button"
            className="chip"
            onClick={() => {
              revokePreview(area.plan)
              revokePreview(area.video)
              setArea(demoArea())
            }}
          >
            Demo: Halle 1 Plan + Video
          </button>
          {folder ? (
            <button
              type="button"
              className="chip"
              onClick={() =>
                setArea({
                  ...area,
                  video: {
                    fileName: `${area.name || 'Halle'} Video — Begehung Demo.mp4`,
                    sizeLabel: 'Demo',
                    kind: 'video',
                  },
                  videoKind: 'demo',
                })
              }
            >
              Demo-Begehungsvideo (für ASR A2.2)
            </button>
          ) : null}
        </div>
      </div>

      <div className="actions">
        {folder ? (
          <>
            <button
              type="button"
              className="btn btn--primary"
              disabled={!canContinuePlans}
              onClick={() => navigate('/analyse')}
            >
              {area.videoKind === 'upload' || area.videoKind === 'demo'
                ? 'Analyse inkl. ASR A2.2'
                : 'Analyse Konzept/Pläne (ohne Video)'}
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              disabled={!canContinueWithVideo}
              onClick={() => navigate('/analyse')}
            >
              Nur mit Video weiter
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn--primary"
            disabled={!canContinueWithVideo}
            onClick={() => navigate('/vignetten')}
          >
            Weiter zu Prüfvignetten
          </button>
        )}
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/konzept')}>
          Zurück
        </button>
      </div>
    </Shell>
  )
}
