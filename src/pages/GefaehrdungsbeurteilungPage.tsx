import { useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  buildGbuFromProtokoll,
  buildProtokollFromBegehung,
} from '../begehung/buildProtokollFromBegehung'
import { Shell } from '../components/Shell'
import { DEMO_BEGEHUNGSPROTOKOLL } from '../demoProtokoll'
import type { GbuPrioritaet } from '../demoGefaehrdung'

function prioClass(p: GbuPrioritaet) {
  if (p === 'hoch') return 'gbu-prio gbu-prio--hoch'
  if (p === 'mittel') return 'gbu-prio gbu-prio--mittel'
  return 'gbu-prio gbu-prio--niedrig'
}

function prioLabel(p: GbuPrioritaet) {
  if (p === 'hoch') return 'Hoch'
  if (p === 'mittel') return 'Mittel'
  return 'Niedrig'
}

export function GefaehrdungsbeurteilungPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const fromBegehung = params.get('from') === 'begehung'

  const gbu = useMemo(() => {
    const proto = fromBegehung ? buildProtokollFromBegehung() : DEMO_BEGEHUNGSPROTOKOLL
    return buildGbuFromProtokoll(proto)
  }, [fromBegehung])

  return (
    <Shell step="report">
      <div className="proto-toolbar no-print">
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>
            Gefährdungsbeurteilung
          </h1>
          <p className="section-lead" style={{ margin: 0 }}>
            {gbu.quelle}
          </p>
        </div>
        <div className="proto-toolbar__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            Drucken / PDF
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() =>
              navigate(fromBegehung ? '/protokoll?from=begehung' : '/protokoll')
            }
          >
            Zum Protokoll
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/begehung')}>
            Zur Begehung
          </button>
        </div>
      </div>

      <div className="proto-meta-bar no-print" aria-label="Kurzstatus">
        <span className="badge badge--kritisch">
          {gbu.rows.filter((r) => r.prioritaet === 'hoch').length} hoch
        </span>
        <span className="badge badge--hinweis">
          {gbu.rows.filter((r) => r.prioritaet === 'mittel').length} mittel
        </span>
        <span className="badge badge--ok">
          {gbu.rows.filter((r) => r.prioritaet === 'niedrig').length} niedrig
        </span>
        <span className="proto-meta-bar__date">{gbu.datum}</span>
      </div>

      <article className="proto-doc gbu-doc" aria-label="Gefährdungsbeurteilung Brandschutz">
        <header className="proto-doc__firma">
          <strong>Brandklar Brandschutz GmbH</strong>
          <div>Demo · Weiß/Blau UI · druckbares Dokument</div>
        </header>

        <dl className="proto-doc__kopf">
          <div>
            <dt>Dokument:</dt>
            <dd>
              <strong>{gbu.titel}</strong>
            </dd>
          </div>
          <div>
            <dt>Datum:</dt>
            <dd>
              <strong>{gbu.datum}</strong>
            </dd>
          </div>
          <div>
            <dt>Objekt/Bereich:</dt>
            <dd>
              <strong>{gbu.objekt.name}</strong>
              <div>{gbu.objekt.street}</div>
              <div>
                <strong>{gbu.objekt.zipCity}</strong>
              </div>
              <div className="proto-doc__bereich">{gbu.objekt.bereich}</div>
            </dd>
          </div>
        </dl>

        <p className="gbu-lead">{gbu.zusammenfassung}</p>
        <p className="demo-note">{gbu.disclaimer}</p>

        <section className="proto-doc__section">
          <h2>Gefährdungen und Maßnahmen</h2>
          <div className="proto-table-wrap">
            <table className="proto-table gbu-table">
              <thead>
                <tr>
                  <th>Gefährdung</th>
                  <th>Betroffene</th>
                  <th>Maßnahme</th>
                  <th>Priorität / Frist</th>
                </tr>
              </thead>
              <tbody>
                {gbu.rows.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <p className="gbu-row__title">{row.gefaehrdung}</p>
                      {row.ort ? (
                        <p className="proto-fest__meta">
                          <strong>Ort:</strong> {row.ort}
                        </p>
                      ) : null}
                      {row.norm ? (
                        <p className="proto-fest__meta">
                          <strong>Norm:</strong> {row.norm}
                        </p>
                      ) : null}
                    </td>
                    <td>{row.betroffene}</td>
                    <td>{row.massnahme}</td>
                    <td>
                      <span className={prioClass(row.prioritaet)}>{prioLabel(row.prioritaet)}</span>
                      <div className="gbu-frist">{row.frist}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="proto-doc__footer">
          Brandklar Demo · Gefährdungsbeurteilung · aus Protokoll-Mängeln
        </footer>
      </article>
    </Shell>
  )
}
