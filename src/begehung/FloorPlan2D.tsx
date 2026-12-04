import { useMemo, useState, type CSSProperties } from 'react'
import { floorPlanSvgDataUrl } from './generateFloorPlan'
import {
  PLAN2D_DIMS,
  PLAN2D_SPOTS,
  findKindColor,
  findKindLabel,
  type PlanFindSpot,
} from './plan2dMock'

type FloorPlan2DProps = {
  lengthM?: number
  widthM?: number
  spots?: PlanFindSpot[]
}

export function FloorPlan2D({
  lengthM = PLAN2D_DIMS.lengthM,
  widthM = PLAN2D_DIMS.widthM,
  spots = PLAN2D_SPOTS,
}: FloorPlan2DProps) {
  const [selectedId, setSelectedId] = useState<string | null>(spots[0]?.id ?? null)
  const planUrl = useMemo(() => floorPlanSvgDataUrl({ lengthM, widthM }), [lengthM, widthM])
  const selected = spots.find((s) => s.id === selectedId) ?? null

  return (
    <div className="plan2d">
      <div className="plan2d__canvas-wrap">
        <div className="plan2d__canvas" role="img" aria-label={`Grundriss ${lengthM} × ${widthM} m`}>
          <img src={planUrl} alt="" className="plan2d__bg" />
          {spots.map((spot) => {
            const active = spot.id === selectedId
            return (
              <button
                key={spot.id}
                type="button"
                className={active ? 'plan2d__pin is-active' : 'plan2d__pin'}
                style={
                  {
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    '--pin': findKindColor(spot.kind),
                  } as CSSProperties
                }
                onClick={() => setSelectedId(spot.id)}
                aria-pressed={active}
                aria-label={`${spot.label}: ${findKindLabel(spot.kind)}`}
              >
                <span className="plan2d__pin-dot" />
                <span className="plan2d__pin-label">{spot.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      <aside className="plan2d__side">
        <ul className="plan2d__legend" aria-label="Legende">
          <li>
            <i style={{ background: findKindColor('gefunden') }} /> gefunden
          </li>
          <li>
            <i style={{ background: findKindColor('vergessen') }} /> vergessen
          </li>
          <li>
            <i style={{ background: findKindColor('prueffrist') }} /> Prüffrist aus Plakette
          </li>
        </ul>

        <ul className="plan2d__list" aria-label="Fundorte">
          {spots.map((spot) => (
            <li key={spot.id}>
              <button
                type="button"
                className={spot.id === selectedId ? 'plan2d__row is-active' : 'plan2d__row'}
                onClick={() => setSelectedId(spot.id)}
              >
                <i style={{ background: findKindColor(spot.kind) }} />
                <span>
                  <strong>{spot.label}</strong>
                  <em>{findKindLabel(spot.kind)}</em>
                </span>
              </button>
            </li>
          ))}
        </ul>

        {selected ? (
          <div className="plan2d__detail">
            <h3>{selected.label}</h3>
            <p className="plan2d__badge" style={{ color: findKindColor(selected.kind) }}>
              {findKindLabel(selected.kind)}
            </p>
            <p>{selected.detail}</p>
            {selected.plaque ? (
              <p className="demo-note">
                Plakette (Mock): {selected.plaque}
                {selected.due ? ` · Prüffrist ${selected.due}` : ''}
              </p>
            ) : null}
          </div>
        ) : null}
      </aside>
    </div>
  )
}
