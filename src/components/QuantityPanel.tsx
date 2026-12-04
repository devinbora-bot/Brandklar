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
  return (
    <div className="qty-panel">
      {quantities.summaryLines.map((line) => (
        <p key={line} className="qty-summary">
          {line}
        </p>
      ))}
      <List title="Laut Konzept gefordert" items={quantities.required} />
      {mode === 'voll' ? (
        <List title="In Plänen / Abnahme erkannt (Ist)" items={quantities.existing} />
      ) : null}
    </div>
  )
}
