import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'

const STEPS_DEFAULT = [
  'Plan und Video verknüpfen…',
  'Mit Brandschutzkonzept abgleichen…',
  'Demo-Normen und Prüfvignetten prüfen…',
  'Mängelbericht erstellen…',
]

const STEPS_FOLDER = [
  'Ordnerdateien lesen (Konzept, Pläne, Abnahme)…',
  'Mit Brandschutzkonzept abgleichen…',
  'Demo-Normen und Ausführungsstand prüfen…',
  'Mängelbericht erstellen…',
]

export function AnalyzingPage() {
  const navigate = useNavigate()
  const { area, concept, folder, runAnalysis } = useInspection()
  const [active, setActive] = useState(0)
  const runRef = useRef(runAnalysis)
  runRef.current = runAnalysis
  const videoReady = area.videoKind === 'upload' || area.videoKind === 'demo'
  const steps = folder
    ? videoReady
      ? [
          'Ordnerdateien lesen…',
          'Konzeptbedarf je Bereich…',
          'Video: Ist-Löscher & ASR A2.2…',
          'Mängelbericht erstellen…',
        ]
      : STEPS_FOLDER
    : STEPS_DEFAULT

  useEffect(() => {
    const hasConcept = concept.conceptText.trim().length > 0
    const hasPlan = Boolean(area.plan)
    // Ohne Video: Ordner/Konzept+Plan erlaubt; mit manuellem Flow weiter Video nötig
    const ok = hasConcept && hasPlan && (Boolean(folder) || Boolean(area.video))
    if (!ok) {
      if (!hasConcept) {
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
  }, [area.video, area.plan, concept.conceptText, folder, navigate])

  return (
    <Shell step="analyse">
      <div className="analyzing">
        <div className="analyzing__ring" aria-hidden />
        <h1>Analyse läuft</h1>
        <p>
          Wir prüfen {area.name || 'den Bereich'}
          {concept.objectName ? ` in ${concept.objectName}` : ''}
          {folder ? ' anhand des geladenen Objektordners' : ' gegen Konzept und Pläne'}
          {videoReady ? '; ASR A2.2 mit Video' : ''}.
        </p>
        <ul className="progress-list">
          {steps.map((label, i) => (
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
