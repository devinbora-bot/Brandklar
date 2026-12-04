import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadAkten } from '../akten'
import {
  analyzeSiteCompliance,
  buildOpenMeasures,
  CLIENT_PORTAL_DEMO,
} from '../compliance/analyzeSiteCompliance'
import type { OpenMeasure, SiteComplianceResult } from '../compliance/types'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'

export function KundenportalPage() {
  const navigate = useNavigate()
  const { quantities } = useInspection()
  const [loading, setLoading] = useState(true)
  const [compliance, setCompliance] = useState<SiteComplianceResult | null>(null)
  const [measures, setMeasures] = useState<OpenMeasure[]>([])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    void analyzeSiteCompliance(CLIENT_PORTAL_DEMO.propertyId, undefined, quantities).then(
      (result) => {
        if (cancelled) return
        const akten = loadAkten()
        setCompliance(result)
        setMeasures(buildOpenMeasures(result, akten))
        setLoading(false)
      },
    )
    return () => {
      cancelled = true
    }
  }, [quantities])

  const gap = useMemo(() => {
    if (!compliance) return 0
    return Math.max(0, compliance.requiredExtinguishers - compliance.detectedExtinguishers)
  }, [compliance])

  const statusClass =
    compliance?.securityStatus === 'konform'
      ? 'portal-status portal-status--ok'
      : compliance?.securityStatus === 'kritisch'
        ? 'portal-status portal-status--kritisch'
        : 'portal-status portal-status--warn'

  return (
    <Shell step="portal">
      <div className="portal-toolbar">
        <div>
          <h1 className="section-title" style={{ marginBottom: 4 }}>
            Kundenportal
          </h1>
          <p className="section-lead" style={{ margin: 0 }}>
            {CLIENT_PORTAL_DEMO.propertyName} · Soll/Ist-Einsicht (Demo, anonym)
          </p>
        </div>
        <div className="portal-toolbar__actions">
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/protokoll')}>
            Protokoll
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
            Akten
          </button>
        </div>
      </div>

      {loading || !compliance ? (
        <section className="akten-panel" aria-busy="true">
          <p className="section-lead">KI-Analyse läuft (Mock) …</p>
        </section>
      ) : (
        <>
          <section className={statusClass} aria-label="Sicherheitsstatus">
            <span className="portal-status__label">Sicherheitsstatus</span>
            <strong className="portal-status__value">{compliance.securityStatusLabel}</strong>
            <span className="portal-status__meta">Stand {compliance.analyzedAt}</span>
          </section>

          <section className="portal-grid" aria-label="Soll-Ist Abgleich">
            <article className="portal-card">
              <h2>Feuerlöscher</h2>
              <div className="portal-metric">
                <div>
                  <span className="portal-metric__label">Soll</span>
                  <strong>{compliance.requiredExtinguishers}</strong>
                </div>
                <div>
                  <span className="portal-metric__label">Ist</span>
                  <strong>{compliance.detectedExtinguishers}</strong>
                </div>
                <div>
                  <span className="portal-metric__label">Diff</span>
                  <strong className={gap > 0 ? 'is-bad' : 'is-ok'}>{gap > 0 ? `−${gap}` : '0'}</strong>
                </div>
              </div>
            </article>

            <article className="portal-card">
              <h2>Empf. Zuluftfläche</h2>
              <p className="portal-card__big">
                {compliance.recommendedVentilationArea.toLocaleString('de-DE')}{' '}
                <span>m²</span>
              </p>
              <p className="demo-note" style={{ margin: 0 }}>
                recommendedVentilationArea (Flutter-Mapping)
              </p>
            </article>
          </section>

          <section className="akten-panel" aria-label="Fehlende Elemente">
            <h2>Fehlende Elemente</h2>
            {compliance.missingElements.length === 0 ? (
              <p className="akten-empty">Keine fehlenden Elemente.</p>
            ) : (
              <ul className="portal-miss-list">
                {compliance.missingElements.map((el) => (
                  <li key={el}>{el}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="akten-panel" aria-label="Offene Maßnahmen">
            <div className="akten-panel__head">
              <h2>Offene Maßnahmen</h2>
              <span className="badge badge--kritisch">{measures.length} offen</span>
            </div>
            {measures.length === 0 ? (
              <p className="akten-empty">Keine offenen Maßnahmen.</p>
            ) : (
              <ul className="portal-actions">
                {measures.map((m) => (
                  <li key={m.id} className={m.overdue ? 'portal-actions__item is-overdue' : 'portal-actions__item'}>
                    <div>
                      <strong>{m.title}</strong>
                      <span className="portal-actions__loc">Ort: {m.location}</span>
                      <span className="portal-actions__src">
                        {m.source === 'protokoll' ? 'aus Protokoll/Akte' : 'aus Compliance-Mock'}
                      </span>
                    </div>
                    <span
                      className={
                        m.overdue ? 'portal-deadline portal-deadline--overdue' : 'portal-deadline'
                      }
                    >
                      {m.deadlineLabel}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <p className="demo-note">
            Mapping aus Bruder-Flutter: analyzeSiteCompliance → SiteComplianceResult ·
            ClientPortalScreen → diese Seite. Keine Brinkmann-PII.
          </p>
        </>
      )}
    </Shell>
  )
}
