import { useNavigate } from 'react-router-dom'
import { FloorPlan2D } from '../begehung/FloorPlan2D'
import { DEMO_SPOT_ID, PLAN2D_DIMS, PLAN2D_FLOW } from '../begehung/plan2dMock'
import { Shell } from '../components/Shell'

export function Plan2DPage() {
  const navigate = useNavigate()

  return (
    <Shell step="scan">
      <div className="scan-simple">
        <header className="scan-simple__head">
          <div>
            <h1 className="section-title" style={{ marginBottom: 4 }}>
              2D-Plan · Fundorte
            </h1>
            <p className="section-lead" style={{ margin: 0 }}>
              Flucht-/Rettungswegplan + Hallenmaße → maßstabsgerecht · DIN EN ISO 7010 / ASR A1.3
            </p>
          </div>
          <div className="scan-toolbar__actions">
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/begehung')}>
              3D-Begehung
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => navigate('/protokoll')}>
              Protokoll
            </button>
          </div>
        </header>

        <ol className="plan2d-flow" aria-label="Ablauf">
          {PLAN2D_FLOW.map((step, i) => (
            <li key={step}>
              <span>{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>

        <p className="plan2d-hint">
          Demo hinterlegt: Fluchtwegplan · Halle/Raum{' '}
          <strong>
            {PLAN2D_DIMS.lengthM} × {PLAN2D_DIMS.widthM} m
          </strong>
          . Symbol tippen — z. B. <strong>RWA Bienfeld</strong> — zeigt, was im Video gesehen wurde.
        </p>

        <section className="scan-card scan-card--model" aria-label="2D-Grundriss Fundorte">
          <div className="scan-card__model-head">
            <h2>Grundriss mit KI-Symbolen</h2>
            <div className="scan-card__actions">
              <button type="button" className="btn btn--ghost" onClick={() => navigate('/begehung')}>
                Zur 3D-Ansicht
              </button>
            </div>
          </div>
          <FloorPlan2D initialSelectedId={DEMO_SPOT_ID} />
        </section>
      </div>
    </Shell>
  )
}
