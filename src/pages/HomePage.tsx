import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'

export function HomePage() {
  const navigate = useNavigate()
  const { resetAll } = useInspection()

  return (
    <Shell step="home" showBrand={false}>
      <section className="hero">
        <div className="hero__visual" aria-hidden />
        <h1 className="hero__brand">
          Brand<span>klar</span>
        </h1>
        <p className="hero__lead">
          Plan und Video verknüpfen, Prüfvignetten checken, Mängel sofort verstehen — vor Ort und
          ohne Schulungsaufwand.
        </p>
        <div className="home-actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              resetAll()
              navigate('/konzept')
            }}
          >
            Prüfung starten
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            onClick={() => {
              resetAll()
              navigate('/konzept')
            }}
          >
            Objekt anlegen
          </button>
        </div>
      </section>
    </Shell>
  )
}
