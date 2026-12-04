import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { DEMO_BEGEHUNGSPROTOKOLL } from '../demoProtokoll'

export function ProtokollPage() {
  const navigate = useNavigate()
  const p = DEMO_BEGEHUNGSPROTOKOLL
  const erfuellt = p.checkpoints.filter((c) => c.status === 'erfuellt').length
  const maengelCount = p.checkpoints.filter((c) => c.status === 'mangel').length

  return (
    <Shell step="report">
      <div className="proto-toolbar no-print">
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>
            Begehungsprotokoll
          </h1>
          <p className="section-lead" style={{ margin: 0 }}>
            Vorlage-Struktur · Demo-Objekt Oknal · keine Kundendaten aus der PDF-Vorlage
          </p>
        </div>
        <div className="proto-toolbar__actions">
          <button type="button" className="btn btn--primary" onClick={() => window.print()}>
            Drucken / PDF
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/kundenportal')}>
            Kundenportal
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
            Zur Startseite
          </button>
        </div>
      </div>

      <div className="proto-meta-bar no-print" aria-label="Kurzstatus">
        <span className="badge badge--ok">{erfuellt} erfüllt</span>
        <span className="badge badge--kritisch">{maengelCount} Mangel</span>
        <span className="proto-meta-bar__date">{p.datum}</span>
      </div>

      <article className="proto-doc" aria-label="Begehungsprotokoll Brandschutz">
        <header className="proto-doc__firma">
          <strong>{p.firma.name}</strong>
          <div>{p.firma.street}</div>
          <div>{p.firma.zipCity}</div>
          <div>
            E-Mail:{' '}
            <a className="proto-doc__link" href={`mailto:${p.firma.email}`}>
              {p.firma.email}
            </a>
          </div>
          <div>
            Web: <span className="proto-doc__link">{p.firma.web}</span>
          </div>
        </header>

        <dl className="proto-doc__kopf">
          <div>
            <dt>Begehungsprotokoll:</dt>
            <dd>
              <strong>{p.titel}</strong>
            </dd>
          </div>
          <div>
            <dt>Datum der Begehung:</dt>
            <dd>
              <strong>{p.datum}</strong>
            </dd>
          </div>
          <div>
            <dt>Objekt/Bereich:</dt>
            <dd>
              <strong>{p.objekt.name}</strong>
              <div>{p.objekt.street}</div>
              <div>
                <strong>{p.objekt.zipCity}</strong>
              </div>
              <div className="proto-doc__bereich">{p.objekt.bereich}</div>
            </dd>
          </div>
        </dl>

        <section className="proto-doc__block">
          <h2 className="proto-doc__label">Teilnehmer:</h2>
          <ul className="proto-doc__list">
            {p.teilnehmer.map((t) => (
              <li key={t.name}>
                {t.name}
                {t.rolle ? <span className="proto-doc__rolle">{t.rolle}</span> : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="proto-doc__block">
          <h2 className="proto-doc__label">Verteiler:</h2>
          <ul className="proto-doc__list">
            {p.verteiler.map((v) => (
              <li key={v.name}>
                {v.name}
                {v.firma ? <span className="proto-doc__rolle">{v.firma}</span> : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="proto-doc__brief">
          <p>{p.anschreiben.anrede}</p>
          <p>{p.anschreiben.text}</p>
        </section>

        <section className="proto-doc__section">
          <h2>Checkpunkte</h2>
          <p className="proto-doc__hint">Status je Prüfpunkt: Erfüllt oder Mangel</p>
          <ul className="proto-checks">
            {p.checkpoints.map((c) => (
              <li
                key={c.id}
                className={
                  c.status === 'erfuellt' ? 'proto-checks__item is-ok' : 'proto-checks__item is-mangel'
                }
              >
                <span
                  className={
                    c.status === 'erfuellt' ? 'proto-status proto-status--ok' : 'proto-status proto-status--mangel'
                  }
                >
                  {c.status === 'erfuellt' ? 'Erfüllt' : 'Mangel'}
                </span>
                <div>
                  <strong>{c.title}</strong>
                  {c.note ? <div className="proto-checks__note">{c.note}</div> : null}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="proto-doc__section">
          <h2>Mängel / Feststellungen</h2>
          <div className="proto-table-wrap">
            <table className="proto-table">
              <thead>
                <tr>
                  <th>Mängel / Feststellungen</th>
                  <th>Fotos</th>
                  <th>Maßnahmen / Verbesserungsvorschläge</th>
                  <th>Betrifft / Verantwortlich</th>
                </tr>
              </thead>
              <tbody>
                {p.maengel.map((row) => (
                  <tr key={row.id}>
                    <td>{row.feststellung}</td>
                    <td>
                      {row.fotoLabel ? (
                        <div className="proto-foto" aria-hidden>
                          {row.fotoLabel}
                        </div>
                      ) : (
                        <span className="proto-foto--empty">—</span>
                      )}
                    </td>
                    <td>{row.massnahme}</td>
                    <td>{row.verantwortlich}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="proto-doc__section">
          <h2>Nächste Prüfungen</h2>
          <ul className="proto-pruefungen">
            {p.naechstePruefungen.map((n) => (
              <li key={n.label}>
                <span>{n.label}</span>
                <strong>{n.nextAt}</strong>
              </li>
            ))}
          </ul>
        </section>

        <section className="proto-doc__abschluss">
          <p>{p.abschluss}</p>
          <div className="proto-sign">
            <div>{p.unterschrift.datum}</div>
            <div className="proto-sign__name">gez. {p.unterschrift.name}</div>
            <div>{p.unterschrift.rolle}</div>
          </div>
        </section>

        <footer className="proto-doc__footer">
          Brandklar Demo · Begehungsprotokoll · Seite 1
        </footer>
      </article>
    </Shell>
  )
}
