import { useState } from 'react'
import {
  KNOWLEDGE_HINT,
  MOCK_NORMEN_CHECK,
  MOCK_SPEECH_LINES,
  SPEECH_VIDEO_KLARTEXT,
  kiExtraFindings,
  spokenFindings,
  type NormenCheckItem,
  type SpeechFinding,
} from './speechVideoMock'

type VideoSpeechDemoProps = {
  videoName: string | null
  videoUrl?: string
  onNeedVideo?: () => void
}

type Phase = 'idle' | 'running' | 'done'

function statusClass(status: SpeechFinding['status'] | NormenCheckItem['status']) {
  if (status === 'ok') return 'vsd-finding vsd-finding--ok'
  if (status === 'hinweis') return 'vsd-finding vsd-finding--hinweis'
  return 'vsd-finding vsd-finding--mangel'
}

function statusLabel(status: SpeechFinding['status'] | NormenCheckItem['status']) {
  if (status === 'ok') return 'ok'
  if (status === 'hinweis') return 'Hinweis'
  return 'Mangel'
}

function FindingList({ items, empty }: { items: SpeechFinding[]; empty: string }) {
  if (!items.length) return <p className="vsd__empty">{empty}</p>
  return (
    <ul className="vsd__findings">
      {items.map((f) => (
        <li key={f.id} className={statusClass(f.status)}>
          <div className="vsd-finding__top">
            <strong>{f.title}</strong>
            <span>{statusLabel(f.status)}</span>
          </div>
          <p>{f.detail}</p>
          {f.refs.length ? (
            <p className="vsd-finding__refs">{f.refs.join(' · ')}</p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}

export function VideoSpeechDemo({
  videoName,
  videoUrl = '/Brandklar/videos/flur-test.mp4',
  onNeedVideo,
}: VideoSpeechDemoProps) {
  const [phase, setPhase] = useState<Phase>('idle')
  const spoken = spokenFindings()
  const kiExtra = kiExtraFindings()

  function run() {
    if (!videoName) {
      onNeedVideo?.()
      return
    }
    setPhase('running')
    window.setTimeout(() => setPhase('done'), 900)
  }

  function reset() {
    setPhase('idle')
  }

  return (
    <section className="vsd" aria-label="Video und Sprache">
      <header className="vsd__head">
        <div>
          <h2>Video + Sprache</h2>
          <p className="vsd__lead">
            KI wertet Bild und Sprache aus — und prüft Normen auch ohne Ansage (Vergessen
            abfangen).
          </p>
        </div>
        <div className="vsd__actions">
          {phase === 'done' ? (
            <button type="button" className="btn btn--ghost" onClick={reset}>
              Zurücksetzen
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn--primary"
            disabled={phase === 'running'}
            onClick={run}
          >
            {phase === 'running'
              ? 'Wertet aus…'
              : phase === 'done'
                ? 'Erneut auswerten'
                : 'Bild + Sprache auswerten'}
          </button>
        </div>
      </header>

      {phase === 'idle' ? (
        <p className="vsd__hint">
          {videoName
            ? `Bereit: ${videoName} — Auswertung starten.`
            : 'Zuerst Video wählen oder Demo laden, dann auswerten.'}
        </p>
      ) : null}

      {phase === 'running' ? (
        <p className="vsd__hint vsd__hint--run" role="status">
          Bild, Sprache und Wissensbasis (Normen-Check) werden zusammengeführt…
        </p>
      ) : null}

      {phase === 'done' ? (
        <div className="vsd__result">
          <p className="vsd__klartext" role="status">
            {SPEECH_VIDEO_KLARTEXT}
          </p>
          <p className="vsd__kb" role="note">
            {KNOWLEDGE_HINT}
          </p>

          <div className="vsd__grid">
            <div className="vsd__col">
              <h3>Begehungsvideo</h3>
              <video className="vsd__video" src={videoUrl} controls playsInline muted />
              <p className="vsd__meta">{videoName}</p>
            </div>

            <div className="vsd__col">
              <h3>Gesprochene Funde (Mock)</h3>
              <ul className="vsd__transcript">
                {MOCK_SPEECH_LINES.map((line) => (
                  <li key={line.id}>
                    <time>{line.t}</time>
                    <span className={line.source === 'sprache' ? 'vsd-tag vsd-tag--voice' : 'vsd-tag'}>
                      {line.source === 'sprache' ? 'Sprache' : 'Bild'}
                    </span>
                    <p>{line.text}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="vsd__col">
              <h3>Nur gesprochen</h3>
              <FindingList items={spoken} empty="Keine reinen Sprachfunde." />
              <h3 className="vsd__subhead">KI zusätzlich gefunden</h3>
              <FindingList items={kiExtra} empty="Keine KI-Zusatzfunde." />
            </div>
          </div>

          <section className="vsd__norms" aria-label="Normen-Check auch ohne Ansage">
            <header className="vsd__norms-head">
              <h3>Normen-Check (auch ohne Ansage)</h3>
              <p>
                Vergessen abfangen: Löscherzahl ASR, Schilder über Notausgängen, Prüffristen,
                RWA — aus hinterlegter Wissensbasis.
              </p>
            </header>
            <ul className="vsd__findings vsd__findings--norms">
              {MOCK_NORMEN_CHECK.map((n) => (
                <li key={n.id} className={statusClass(n.status)}>
                  <div className="vsd-finding__top">
                    <strong>{n.title}</strong>
                    <span>{statusLabel(n.status)}</span>
                  </div>
                  <p>{n.detail}</p>
                  <p className="vsd-finding__refs">
                    {n.refs.join(' · ')}
                    {n.ruleIds.length ? ` · Regeln: ${n.ruleIds.join(', ')}` : ''}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      ) : null}
    </section>
  )
}
