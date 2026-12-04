import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import type { Severity } from '../types'

function badgeLabel(s: Severity) {
  if (s === 'kritisch') return 'Kritisch'
  if (s === 'hinweis') return 'Hinweis'
  return 'In Ordnung'
}

export function ReportPage() {
  const navigate = useNavigate()
  const { concept, video, result, resetAll } = useInspection()

  if (!result) {
    return (
      <Shell step="report">
        <h1 className="section-title">Kein Report</h1>
        <p className="section-lead">Starte zuerst eine Analyse mit Konzept und Video.</p>
        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={() => navigate('/')}>
            Zur Startseite
          </button>
        </div>
      </Shell>
    )
  }

  const issues = result.findings.filter((f) => f.severity !== 'ok')
  const oks = result.findings.filter((f) => f.severity === 'ok')

  return (
    <Shell step="report">
      <div className="report-score">
        <div>
          <h1>{result.scoreLabel}</h1>
          <p>
            {concept.objectName || 'Objekt'}
            {video ? ` · ${video.fileName}` : ''} · {result.analyzedAt}
          </p>
        </div>
        <span className="badge badge--kritisch">Demo</span>
      </div>

      <div className="split-panels">
        <section className="panel panel--bad">
          <h2>Was nicht passt</h2>
          <ul>
            {result.summaryBad.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="panel panel--good">
          <h2>Was gut ist</h2>
          <ul>
            {result.summaryGood.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <h2 className="section-title" style={{ fontSize: '1.25rem', marginBottom: 12 }}>
        Findings
      </h2>
      <div className="findings">
        {[...issues, ...oks].map((f, i) => (
          <article
            key={f.id}
            className="finding"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="finding__head">
              <div>
                <h3>{f.title}</h3>
                {f.location ? <div className="finding__loc">{f.location}</div> : null}
              </div>
              <span className={`badge badge--${f.severity}`}>{badgeLabel(f.severity)}</span>
            </div>
            <p>{f.detail}</p>
          </article>
        ))}
      </div>

      <p className="demo-note">
        Prototyp mit simulierter Analyse. Später kann hier echte KI an Konzept und Normen
        angebunden werden.
      </p>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            resetAll()
            navigate('/')
          }}
        >
          Neue Prüfung
        </button>
        <button type="button" className="btn btn--secondary" onClick={() => navigate('/video')}>
          Anderes Video
        </button>
      </div>
    </Shell>
  )
}
