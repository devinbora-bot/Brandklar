import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'

const STEPS = [
  'Videoframes vorbereiten…',
  'Mit Brandschutzkonzept abgleichen…',
  'Kennzeichnung und Löscheinrichtungen prüfen…',
  'Report erstellen…',
]

export function AnalyzingPage() {
  const navigate = useNavigate()
  const { video, concept, runAnalysis } = useInspection()
  const [active, setActive] = useState(0)
  const runRef = useRef(runAnalysis)
  runRef.current = runAnalysis

  useEffect(() => {
    if (!video || !concept.conceptText.trim()) {
      navigate(video ? '/konzept' : '/video', { replace: true })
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
  }, [video, concept.conceptText, navigate])

  return (
    <Shell step="analyse">
      <div className="analyzing">
        <div className="analyzing__ring" aria-hidden />
        <h1>Analyse läuft</h1>
        <p>
          Wir prüfen das Video gegen das hinterlegte Konzept
          {concept.objectName ? ` für ${concept.objectName}` : ''}.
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
        <p className="demo-note">Hinweis: Die Auswertung ist eine Demo-Simulation — noch keine echte KI.</p>
      </div>
    </Shell>
  )
}
