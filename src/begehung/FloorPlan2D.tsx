import { useMemo, useState, type CSSProperties } from 'react'
import { floorPlanSvgDataUrl } from './generateFloorPlan'
import { IsoSafetySymbol, isoCodeHint, isoSignLabel } from './IsoSafetySymbol'
import {
  DEMO_SPOT_ID,
  PLAN2D_DIMS,
  PLAN2D_SPOTS,
  findKindColor,
  findKindLabel,
  type PlanFindSpot,
  type PlanSymbolKind,
} from './plan2dMock'

type FloorPlan2DProps = {
  lengthM?: number
  widthM?: number
  spots?: PlanFindSpot[]
  /** Startauswahl — Demo „RWA Bienfeld“ */
  initialSelectedId?: string
}

const LEGEND_SYMBOLS: PlanSymbolKind[] = [
  'feuerloescher',
  'feuerloescher_fahrbar',
  'feuerloeschdecke',
  'mittel_brandbekaempfung',
  'rwa_geraet',
  'rwa_notausloeser',
  'notausgang',
  'brandschutztuer',
  'bma_bedientaster',
  'bma_brandmeldetelefon',
]

export function FloorPlan2D({
  lengthM = PLAN2D_DIMS.lengthM,
  widthM = PLAN2D_DIMS.widthM,
  spots = PLAN2D_SPOTS,
  initialSelectedId = DEMO_SPOT_ID,
}: FloorPlan2DProps) {
  const [selectedId, setSelectedId] = useState<string | null>(
    spots.some((s) => s.id === initialSelectedId) ? initialSelectedId : (spots[0]?.id ?? null),
  )
  const planUrl = useMemo(() => floorPlanSvgDataUrl({ lengthM, widthM }), [lengthM, widthM])
  const selected = spots.find((s) => s.id === selectedId) ?? null
  const scaleNote = `1 m ≈ ${(100 / Math.max(lengthM, widthM)).toFixed(1)} % der Planachse`

  return (
    <div className="plan2d">
      <div className="plan2d__canvas-wrap">
        <p className="plan2d__scale">
          Maßstabsgerecht · {lengthM} × {widthM} m · {scaleNote} · DIN EN ISO 7010 / ASR A1.3
        </p>
        <div
          className="plan2d__canvas"
          style={{ aspectRatio: `${lengthM} / ${widthM * 1.2}` } as CSSProperties}
          role="img"
          aria-label={`Grundriss ${lengthM} × ${widthM} m`}
        >
          <img src={planUrl} alt="" className="plan2d__bg" />
          {spots.map((spot) => {
            const active = spot.id === selectedId
            const sign = isoSignLabel(spot.symbol)
            return (
              <button
                key={spot.id}
                type="button"
                className={
                  active
                    ? `plan2d__pin plan2d__pin--iso plan2d__pin--${spot.symbol} is-active`
                    : `plan2d__pin plan2d__pin--iso plan2d__pin--${spot.symbol}`
                }
                style={
                  {
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    '--pin': findKindColor(spot.kind),
                  } as CSSProperties
                }
                onClick={() => setSelectedId(spot.id)}
                aria-pressed={active}
                aria-label={`${spot.label}: ${sign}, ${findKindLabel(spot.kind)}`}
                title={`${spot.label} · ${sign}`}
              >
                <span className="plan2d__iso" aria-hidden>
                  <IsoSafetySymbol symbol={spot.symbol} size={36} />
                  <span className="plan2d__iso-status" />
                </span>
                <span className="plan2d__iso-caption">{sign}</span>
              </button>
            )
          })}
        </div>
      </div>

      <aside className="plan2d__side">
        <ul className="plan2d__legend" aria-label="Status">
          <li>
            <i style={{ background: findKindColor('gefunden') }} /> gefunden
          </li>
          <li>
            <i style={{ background: findKindColor('vergessen') }} /> vergessen
          </li>
          <li>
            <i style={{ background: findKindColor('prueffrist') }} /> Prüffrist
          </li>
        </ul>

        <ul className="plan2d__iso-legend" aria-label="Normsymbole">
          {LEGEND_SYMBOLS.map((sym) => (
            <li key={sym}>
              <IsoSafetySymbol symbol={sym} size={28} />
              <span>
                <strong>{isoSignLabel(sym)}</strong>
                <em>{isoCodeHint(sym)}</em>
              </span>
            </li>
          ))}
        </ul>

        <ul className="plan2d__list" aria-label="Fundorte">
          {spots.map((spot) => (
            <li key={spot.id}>
              <button
                type="button"
                className={spot.id === selectedId ? 'plan2d__row is-active' : 'plan2d__row'}
                onClick={() => setSelectedId(spot.id)}
              >
                <span className="plan2d__row-iso">
                  <IsoSafetySymbol symbol={spot.symbol} size={28} />
                </span>
                <span>
                  <strong>{spot.label}</strong>
                  <em>
                    {isoSignLabel(spot.symbol)} · {findKindLabel(spot.kind)}
                  </em>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <div className="plan2d__panel" role="region" aria-label={`Detail ${selected.label}`}>
            <header className="plan2d__panel-head">
              <IsoSafetySymbol symbol={selected.symbol} size={40} />
              <div>
                <h3>{selected.label}</h3>
                <p className="plan2d__badge" style={{ color: findKindColor(selected.kind) }}>
                  {findKindLabel(selected.kind)}
                </p>
                <p className="demo-note" style={{ margin: '2px 0 0' }}>
                  Schild: {isoSignLabel(selected.symbol)} · {isoCodeHint(selected.symbol)}
                </p>
              </div>
            </header>

            <dl className="plan2d__panel-grid">
              <div>
                <dt>Im Video gesehen</dt>
                <dd>{selected.video.seen ? 'Ja' : 'Nein'}</dd>
              </div>
              <div>
                <dt>Typ</dt>
                <dd>{selected.video.typeLabel}</dd>
              </div>
              <div>
                <dt>Plakette / Frist</dt>
                <dd>
                  {selected.video.plaque
                    ? `${selected.video.plaque}${selected.video.due ? ` · ${selected.video.due}` : ''}`
                    : selected.video.due
                      ? selected.video.due
                      : '—'}
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{findKindLabel(selected.kind)}</dd>
              </div>
            </dl>
            <p className="plan2d__panel-note">{selected.video.note}</p>
            <p className="demo-note">{selected.detail}</p>
          </div>
        ) : (
          <p className="section-lead">Symbol auf dem Plan antippen.</p>
        )}
      </aside>
    </div>
  )
}
