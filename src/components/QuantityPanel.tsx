import {
  evidenceLabel,
  type CompareRow,
  type QuantityItem,
  type QuantitySnapshot,
} from '../quantityExtract'

type Props = {
  quantities: QuantitySnapshot
  mode?: 'konzept' | 'voll'
}

function List({ title, items }: { title: string; items: QuantityItem[] }) {
  if (!items.length) return null
  return (
    <section className="qty-block">
      <h3>{title}</h3>
      <ul className="qty-list">
        {items.map((it) => (
          <li key={it.id}>
            <div className="qty-list__main">
              <strong>{it.label}</strong>
              <span className="qty-list__value">{it.value}</span>
            </div>
            <div className="qty-list__meta">
              <span className={`qty-badge qty-badge--${it.evidence}`}>
                {evidenceLabel(it.evidence)}
              </span>
              <span>{it.source}</span>
            </div>
            {it.detail ? <p className="qty-list__detail">{it.detail}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  )
}

function statusLabel(s: CompareRow['status']) {
  if (s === 'ok') return 'OK'
  if (s === 'abweichung') return 'Abweichung'
  if (s === 'fehlt') return 'Lücke'
  return 'Info'
}

function CompareTable({ rows }: { rows: CompareRow[] }) {
  if (!rows.length) return null
  return (
    <section className="qty-block">
      <h3>Gegenüberstellung Konzept · Pläne · Abnahme</h3>
      <div className="compare-table" role="table" aria-label="Dokumentenabgleich">
        <div className="compare-table__head" role="row">
          <span>Thema</span>
          <span>Konzept</span>
          <span>Pläne</span>
          <span>Abnahme</span>
          <span>Status</span>
        </div>
        {rows.map((r) => (
          <div key={r.id} className={`compare-table__row compare-table__row--${r.status}`} role="row">
            <strong>{r.label}</strong>
            <span title={r.konzeptSource}>{r.konzept}</span>
            <span title={r.planSource}>{r.plan}</span>
            <span title={r.abnahmeSource}>{r.abnahme}</span>
            <span className={`compare-status compare-status--${r.status}`}>
              {statusLabel(r.status)}
            </span>
            {r.gapNote ? (
              <p className="compare-table__note" role="cell">
                {r.gapNote}
                <br />
                <small>
                  Quellen: Konzept — {r.konzeptSource} · Plan — {r.planSource} · Abnahme —{' '}
                  {r.abnahmeSource}
                </small>
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  )
}

export function QuantityPanel({ quantities, mode = 'voll' }: Props) {
  const area = quantities.extinguisherByArea
  const konzeptItems = quantities.required.filter(
    (i) =>
      !i.id.startsWith('req-fl-') ||
      i.id === 'req-fl-halle' ||
      i.id === 'req-fl-buero' ||
      i.id === 'req-fl-einbau',
  )

  return (
    <div className="qty-panel">
      {quantities.summaryLines.map((line) => (
        <p key={line} className="qty-summary">
          {line}
        </p>
      ))}

      {area ? (
        <div className="qty-area-cards" aria-label="LE-Bedarf und Stückzahl je Bereich">
          <div className="qty-area-card">
            <span className="qty-area-card__label">Halle</span>
            <strong className="qty-area-card__num">{area.halleLe} LE</strong>
            <span className="qty-area-card__sub">
              → ca. {area.halleDevices} Stück à {area.lePerDevice} LE
            </span>
          </div>
          <div className="qty-area-card">
            <span className="qty-area-card__label">Büro</span>
            <strong className="qty-area-card__num">{area.bueroLe} LE</strong>
            <span className="qty-area-card__sub">
              → ca. {area.bueroDevices} Stück à {area.lePerDevice} LE
            </span>
          </div>
          {area.einbauLe > 0 ? (
            <div className="qty-area-card">
              <span className="qty-area-card__label">Einbau</span>
              <strong className="qty-area-card__num">{area.einbauLe} LE</strong>
              <span className="qty-area-card__sub">
                → ca. {area.einbauDevices} Stück à {area.lePerDevice} LE
              </span>
            </div>
          ) : null}
        </div>
      ) : null}

      {mode === 'konzept' ? (
        <p className="demo-note" style={{ marginTop: 0 }}>
          Unten: Abgleich mit Plänen und Abnahme. ASR A2.2 zu Laufwegen erst mit Begehungsvideo.
        </p>
      ) : null}

      <CompareTable rows={quantities.compareRows} />

      <List
        title={mode === 'konzept' ? 'Weitere Konzept-Mengen' : 'Konzept (Soll)'}
        items={
          mode === 'konzept'
            ? konzeptItems.filter((i) => !i.id.startsWith('req-fl-'))
            : quantities.required
        }
      />
      <List title="Pläne (Ist)" items={quantities.fromPlans} />
      <List title="Abnahme (Ist)" items={quantities.fromAbnahme} />
    </div>
  )
}
