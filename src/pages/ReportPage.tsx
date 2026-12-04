import { useNavigate } from 'react-router-dom'
import { QuantityPanel } from '../components/QuantityPanel'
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
  const { concept, area, result, resetAll, setScenario, quantities } = useInspection()

  if (!result) {
    return (
      <Shell step="report">
        <h1 className="section-title">Kein Report</h1>
        <p className="section-lead">Starte zuerst eine Analyse mit Konzept, Plan und Video.</p>
        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={() => navigate('/')}>
            Zur Startseite
          </button>
        </div>
      </Shell>
    )
  }

  const isOk = result.status === 'alles_erfuellt'
  const issues = result.findings.filter((f) => f.severity !== 'ok')
  const oks = result.findings.filter((f) => f.severity === 'ok')

  return (
    <Shell step="report">
      <div className="report-score">
        <div>
          <h1>{isOk ? 'Alles erfüllt' : 'Mängelbericht'}</h1>
          <p>
            {concept.objectName || 'Objekt'}
            {area.name ? ` · ${area.name}` : ''}
            {area.video ? ` · ${area.video.fileName}` : ''} · {result.analyzedAt}
          </p>
        </div>
        <span className={`badge ${isOk ? 'badge--ok' : 'badge--kritisch'}`}>
          {isOk ? 'Erfüllt' : result.scoreLabel}
        </span>
      </div>

      {area.plan && area.video ? (
        <div className="link-banner link-banner--report" role="status">
          <strong>Verknüpfung</strong>
          <span>
            {area.plan.fileName} ↔ {area.video.fileName}
          </span>
        </div>
      ) : null}

      {quantities ? (
        <div style={{ marginBottom: 22 }}>
          <h2 className="subhead">Mengen: Konzept vs. Ist</h2>
          <QuantityPanel quantities={quantities} mode="voll" />
        </div>
      ) : null}

      {isOk ? (
        <section className="panel panel--good" style={{ marginBottom: 22 }}>
          <h2>Ergebnis</h2>
          <ul>
            {result.summaryGood.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          <div className="split-panels">
            <section className="panel panel--bad">
              <h2>Festgestellte Mängel</h2>
              <ul>
                {result.summaryBad.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="panel panel--good">
              <h2>Was passt</h2>
              <ul>
                {result.summaryGood.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="panel panel--measures">
            <h2>Maßnahmen</h2>
            <ol className="measure-list">
              {result.measures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
          </section>
        </>
      )}

      <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: 10 }}>
        Geprüfte Normen (Demo)
      </h2>
      <ul className="norm-chips">
        {result.normsChecked.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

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
            {f.normRefs?.length ? (
              <div className="qty-list__meta">
                <span>Bezug: {f.normRefs.join(', ')}</span>
                {f.evidence ? (
                  <span className={`qty-badge qty-badge--${f.evidence === 'regelwissen' ? 'ocr' : f.evidence === 'dokumenttext' ? 'dokumenttext' : 'heuristik'}`}>
                    {f.evidence}
                  </span>
                ) : null}
              </div>
            ) : null}
            {f.measure ? (
              <p className="finding__measure">
                <strong>Maßnahme:</strong> {f.measure}
              </p>
            ) : null}
          </article>
        ))}
      </div>

      <p className="demo-note">
        Findings im Begehungsstil mit Regelwissen (Orientierung) und Dokumentbezug — keine
        amtlichen Gesetzestexte. Wissensbasis unter /wissen erweiterbar.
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
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            setScenario(isOk ? 'maengel' : 'alles_ok')
            navigate('/vignetten')
          }}
        >
          Anderes Demo-Szenario
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/bereich')}>
          Bereich ändern
        </button>
      </div>
    </Shell>
  )
}
