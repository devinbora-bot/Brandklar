import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { demoVignettes, recognizeVignetteDates } from '../mockAnalysis'
import type { VignetteEntry } from '../types'

function formatDe(iso: string | null) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}

export function VignettenPage() {
  const navigate = useNavigate()
  const { area, vignetten, updateVignette, setVignetten, scenario, setScenario } =
    useInspection()

  const withPhoto = vignetten.filter((v) => v.photoName).length

  function onPhoto(entry: VignetteEntry, file: File | null) {
    if (!file) return
    if (entry.previewUrl) URL.revokeObjectURL(entry.previewUrl)
    const preferOverdue = scenario === 'maengel' && (entry.kind === 'feuerloescher' || entry.kind === 'wandhydrant')
    const dates = recognizeVignetteDates(entry.kind, file.name, preferOverdue)
    updateVignette(entry.kind, {
      photoName: file.name,
      previewUrl: URL.createObjectURL(file),
      inspectedAt: dates.inspectedAt,
      dueAt: dates.dueAt,
      overdue: dates.overdue,
      demoLoaded: false,
    })
  }

  function loadDemo(next: typeof scenario) {
    setScenario(next)
    for (const v of vignetten) {
      if (v.previewUrl) URL.revokeObjectURL(v.previewUrl)
    }
    setVignetten(demoVignettes(next))
  }

  return (
    <Shell step="vignetten">
      <h1 className="section-title">Prüfvignetten</h1>
      <p className="section-lead">
        Fotos der Prüfplaketten für {area.name || 'den Bereich'} hinterlegen. Die Demo erkennt
        das Prüfdatum — Überfälliges landet im Mängelbericht.
      </p>

      <div className="helper-row" style={{ marginBottom: 14 }}>
        <button type="button" className="chip" onClick={() => loadDemo('maengel')}>
          Demo mit Überfälligen
        </button>
        <button type="button" className="chip" onClick={() => loadDemo('alles_ok')}>
          Demo alles aktuell
        </button>
      </div>

      <div className="vignette-list">
        {vignetten.map((v) => (
          <article key={v.kind} className="vignette-item">
            <div className="vignette-item__head">
              <h2>{v.label}</h2>
              {v.overdue ? (
                <span className="badge badge--kritisch">Überfällig</span>
              ) : v.dueAt ? (
                <span className="badge badge--ok">Aktuell</span>
              ) : (
                <span className="badge badge--hinweis">Offen</span>
              )}
            </div>

            <div className="upload-zone upload-zone--compact">
              <input
                type="file"
                accept="image/*,.png,.jpg,.jpeg,.webp"
                aria-label={`Foto ${v.label}`}
                onChange={(e) => onPhoto(v, e.target.files?.[0] ?? null)}
              />
              <strong>{v.photoName ? 'Foto ersetzen' : 'Foto hinterlegen'}</strong>
              <p>Prüfvignette fotografieren oder wählen.</p>
            </div>

            {v.photoName ? (
              <div className="vignette-meta">
                {v.previewUrl ? (
                  <img src={v.previewUrl} alt={`Vignette ${v.label}`} className="vignette-thumb" />
                ) : (
                  <div className="vignette-thumb vignette-thumb--placeholder" aria-hidden />
                )}
                <div>
                  <strong>{v.photoName}</strong>
                  <p>
                    Geprüft: {formatDe(v.inspectedAt)}
                    <br />
                    Nächste Prüfung: {formatDe(v.dueAt)}
                    {v.demoLoaded ? ' · Demo-Erkennung' : ' · erkannt (Demo)'}
                  </p>
                </div>
              </div>
            ) : null}
          </article>
        ))}
      </div>

      <p className="demo-note">
        {withPhoto}/{vignetten.length} Vignetten hinterlegt. Du kannst auch ohne alle Fotos
        fortfahren — fehlende erscheinen als Hinweis.
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => navigate('/analyse')}
        >
          Analyse starten
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/bereich')}>
          Zurück
        </button>
      </div>
    </Shell>
  )
}
