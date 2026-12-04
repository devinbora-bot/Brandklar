import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  attachMediaToTermin,
  exportProtokollText,
  loadAkten,
  saveProtokollFromAnalysis,
  setMangelStatus,
  type StoredProtokoll,
} from '../akten'
import { getActiveAkte } from '../akten/session'
import { QuantityPanel } from '../components/QuantityPanel'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import type { Severity } from '../types'

function badgeLabel(s: Severity) {
  if (s === 'kritisch') return 'Kritisch'
  if (s === 'hinweis') return 'Hinweis'
  return 'In Ordnung'
}

export function ReportPage() {
  const navigate = useNavigate()
  const { concept, area, result, resetAll, setScenario, quantities } = useInspection()
  const [saved, setSaved] = useState<StoredProtokoll | null>(null)
  const [note, setNote] = useState<string | null>(null)

  if (!result) {
    return (
      <Shell step="report">
        <h1 className="section-title">Kein Report</h1>
        <p className="section-lead">Starte zuerst eine Analyse mit Konzept, Plan und Video.</p>
        <div className="actions">
          <button type="button" className="btn btn--primary" onClick={() => navigate('/')}>
            Zur Startseite
          </button>
        </div>
      </Shell>
    )
  }

  const isOk = result.status === 'alles_erfuellt'
  const issues = result.findings.filter((f) => f.severity !== 'ok')
  const oks = result.findings.filter((f) => f.severity === 'ok')
  const active = getActiveAkte()

  function saveToAkte() {
    const session = getActiveAkte()
    let state = loadAkten()
    let customerId = session?.customerId
    let addressId = session?.addressId
    if (!customerId || !addressId) {
      const demo = state.customers[0]
      if (!demo?.addresses[0]) {
        setNote('Keine Akte vorhanden — auf der Startseite anlegen.')
        return
      }
      customerId = demo.id
      addressId = demo.addresses[0].id
    }
    if (session?.terminId && area.video) {
      state = attachMediaToTermin(
        state,
        session.terminId,
        area.videoKind === 'upload' || area.videoKind === 'demo' ? 'video' : 'foto',
        area.video.fileName,
      )
    }
    const { protokoll } = saveProtokollFromAnalysis(state, {
      customerId,
      addressId,
      terminId: session?.terminId,
      concept,
      result: result!,
    })
    setSaved(protokoll)
    setNote('Protokoll in der Demo-Akte gespeichert.')
  }

  function downloadExport() {
    const p = saved
    if (!p) {
      setNote('Zuerst Protokoll speichern.')
      return
    }
    const state = loadAkten()
    const name = state.customers.find((c) => c.id === p.customerId)?.name ?? 'Demo'
    const blob = new Blob([exportProtokollText(p, name)], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `brandklar-protokoll-${p.id}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  function cycleMangel(mangelId: string) {
    if (!saved) return
    const m = saved.maengel.find((x) => x.id === mangelId)
    if (!m) return
    const nextStatus =
      m.status === 'offen' ? 'in_arbeit' : m.status === 'in_arbeit' ? 'erledigt' : 'offen'
    const state = setMangelStatus(loadAkten(), saved.id, mangelId, nextStatus)
    const updated = state.protokolle.find((p) => p.id === saved.id) ?? null
    setSaved(updated)
  }

  return (
    <Shell step="report">
      <div className="report-score">
        <div>
          <h1>{isOk ? 'Alles erfüllt' : 'Mängelbericht'}</h1>
          <p>
            {concept.objectName || 'Objekt'}
            {area.name ? ` · ${area.name}` : ''}
            {area.video ? ` · ${area.video.fileName}` : ''} · {result.analyzedAt}
          </p>
        </div>
        <span className={`badge ${isOk ? 'badge--ok' : 'badge--kritisch'}`}>
          {isOk ? 'Erfüllt' : result.scoreLabel}
        </span>
      </div>

      <section className="akten-panel" style={{ marginBottom: 18 }}>
        <h2>Protokoll &amp; Akte</h2>
        <div className="home-actions home-actions--stack">
          <button type="button" className="btn btn--primary" onClick={saveToAkte}>
            Protokoll in Akte speichern
          </button>
          <button type="button" className="btn btn--ghost" onClick={downloadExport} disabled={!saved}>
            Bericht exportieren (.txt)
          </button>
        </div>
        {active?.terminId ? (
          <p className="demo-note">Verknüpft mit Termin · Foto/Video am Termin wird mitgespeichert.</p>
        ) : null}
        {note ? <p className="demo-note">{note}</p> : null}
        {saved ? (
          <ul className="akten-list" style={{ marginTop: 10 }}>
            {saved.maengel.map((m) => (
              <li key={m.id} className="akten-list__item">
                <button type="button" className="akten-list__main" onClick={() => cycleMangel(m.id)}>
                  <strong>
                    [{m.status}] {m.title}
                  </strong>
                  <span>Tippen: offen → in Arbeit → erledigt</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </section>

      {area.plan && area.video ? (
        <div className="link-banner link-banner--report" role="status">
          <strong>Verknüpfung</strong>
          <span>
            {area.plan.fileName} ↔ {area.video.fileName}
          </span>
        </div>
      ) : null}

      {quantities ? (
        <div style={{ marginBottom: 22 }}>
          <h2 className="subhead">Mengen: Konzept vs. Ist</h2>
          <QuantityPanel quantities={quantities} mode="voll" />
        </div>
      ) : null}

      {isOk ? (
        <section className="panel panel--good" style={{ marginBottom: 22 }}>
          <h2>Ergebnis</h2>
          <ul>
            {result.summaryGood.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ) : (
        <>
          <div className="split-panels">
            <section className="panel panel--bad">
              <h2>Festgestellte Mängel</h2>
              <ul>
                {result.summaryBad.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="panel panel--good">
              <h2>Was passt</h2>
              <ul>
                {result.summaryGood.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          </div>

          <section className="panel panel--measures">
            <h2>Maßnahmen</h2>
            <ol className="measure-list">
              {result.measures.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ol>
          </section>
        </>
      )}

      <h2 className="section-title" style={{ fontSize: '1.15rem', marginBottom: 10 }}>
        Geprüfte Normen (Demo)
      </h2>
      <ul className="norm-chips">
        {result.normsChecked.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>

      <h2 className="section-title" style={{ fontSize: '1.25rem', marginBottom: 12 }}>
        Findings
      </h2>
      <div className="findings">
        {[...issues, ...oks].map((f, i) => (
          <article
            key={f.id}
            className="finding"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="finding__head">
              <div>
                <h3>{f.title}</h3>
                {f.location ? <div className="finding__loc">{f.location}</div> : null}
              </div>
              <span className={`badge badge--${f.severity}`}>{badgeLabel(f.severity)}</span>
            </div>
            <p>{f.detail}</p>
            {f.normRefs?.length ? (
              <div className="qty-list__meta">
                <span>Bezug: {f.normRefs.join(', ')}</span>
                {f.evidence ? (
                  <span
                    className={`qty-badge qty-badge--${f.evidence === 'regelwissen' ? 'ocr' : f.evidence === 'dokumenttext' ? 'dokumenttext' : 'heuristik'}`}
                  >
                    {f.evidence}
                  </span>
                ) : null}
              </div>
            ) : null}
            {f.measure ? (
              <p className="finding__measure">
                <strong>Maßnahme:</strong> {f.measure}
              </p>
            ) : null}
          </article>
        ))}
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary"
          onClick={() => {
            resetAll()
            navigate('/')
          }}
        >
          Zu den Akten
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => {
            setScenario(isOk ? 'maengel' : 'alles_ok')
            navigate('/vignetten')
          }}
        >
          Anderes Demo-Szenario
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/bereich')}>
          Bereich ändern
        </button>
      </div>
    </Shell>
  )
}
