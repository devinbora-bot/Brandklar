import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'

const STEPS = [
  'Plan und Video verknüpfen…',
  'Mit Brandschutzkonzept abgleichen…',
  'Demo-Normen und Prüfvignetten prüfen…',
  'Mängelbericht erstellen…',
]

export function AnalyzingPage() {
  const navigate = useNavigate()
  const { area, concept, runAnalysis } = useInspection()
  const [active, setActive] = useState(0)
  const runRef = useRef(runAnalysis)
  runRef.current = runAnalysis

  useEffect(() => {
    if (!area.video || !area.plan || !concept.conceptText.trim()) {
      if (!concept.conceptText.trim()) {
        navigate('/konzept', { replace: true })
        return
      }
      navigate('/bereich', { replace: true })
      return
    }

    let cancelled = false
    const timers = [
      window.setTimeout(() => setActive(1), 700),
      window.setTimeout(() => setActive(2), 1500),
      window.setTimeout(() => setActive(3), 2300),
      window.setTimeout(() => {
        if (cancelled) return
        runRef.current()
        navigate('/report', { replace: true })
      }, 3200),
    ]

    return () => {
      cancelled = true
      timers.forEach(clearTimeout)
    }
  }, [area.video, area.plan, concept.conceptText, navigate])

  return (
    <Shell step="analyse">
      <div className="analyzing">
        <div className="analyzing__ring" aria-hidden />
        <h1>Analyse läuft</h1>
        <p>
          Wir prüfen {area.name || 'den Bereich'}
          {concept.objectName ? ` in ${concept.objectName}` : ''} gegen Konzept, Normen und
          Vignetten.
        </p>
        <ul className="progress-list">
          {STEPS.map((label, i) => (
            <li
              key={label}
              className={i < active ? 'is-done' : i === active ? 'is-on' : undefined}
            >
              {label}
            </li>
          ))}
        </ul>
        <p className="demo-note">
          Hinweis: Die Auswertung ist eine Demo-Simulation — noch keine echte KI.
        </p>
      </div>
    </Shell>
  )
}
