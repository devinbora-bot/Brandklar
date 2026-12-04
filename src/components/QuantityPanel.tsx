import { evidenceLabel, type QuantityItem, type QuantitySnapshot } from '../quantityExtract'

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
        <div className="qty-area-cards" aria-label="Feuerlöscher-Bedarf je Bereich">
          <div className="qty-area-card">
            <span className="qty-area-card__label">Halle</span>
            <strong className="qty-area-card__num">ca. {area.halleDevices}</strong>
            <span className="qty-area-card__sub">Feuerlöscher · {area.halleLe} LE</span>
          </div>
          <div className="qty-area-card">
            <span className="qty-area-card__label">Büro</span>
            <strong className="qty-area-card__num">ca. {area.bueroDevices}</strong>
            <span className="qty-area-card__sub">Feuerlöscher · {area.bueroLe} LE</span>
          </div>
          {area.einbauDevices > 0 ? (
            <div className="qty-area-card">
              <span className="qty-area-card__label">Einbau</span>
              <strong className="qty-area-card__num">ca. {area.einbauDevices}</strong>
              <span className="qty-area-card__sub">Feuerlöscher · {area.einbauLe} LE</span>
            </div>
          ) : null}
        </div>
      ) : null}

      {mode === 'konzept' ? (
        <p className="demo-note" style={{ marginTop: 0 }}>
          ASR A2.2 (Laufwege zu vorhandenen Löschern) prüft die App erst, wenn ein Begehungsvideo
          vorliegt.
        </p>
      ) : null}

      <List
        title={mode === 'konzept' ? 'Weitere Konzept-Mengen' : 'Laut Konzept gefordert'}
        items={mode === 'konzept' ? konzeptItems.filter((i) => !i.id.startsWith('req-fl-')) : quantities.required}
      />
      {mode === 'voll' ? (
        <List title="In Plänen / Abnahme erkannt (Ist)" items={quantities.existing} />
      ) : null}
    </div>
  )
}
