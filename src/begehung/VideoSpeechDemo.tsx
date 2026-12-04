import { useState } from 'react'
import {
  MOCK_SPEECH_FINDINGS,
  MOCK_SPEECH_LINES,
  SPEECH_VIDEO_KLARTEXT,
  type SpeechFinding,
} from './speechVideoMock'

type VideoSpeechDemoProps = {
  videoName: string | null
  videoUrl?: string
  onNeedVideo?: () => void
}

type Phase = 'idle' | 'running' | 'done'

function statusClass(status: SpeechFinding['status']) {
  if (status === 'ok') return 'vsd-finding vsd-finding--ok'
  if (status === 'hinweis') return 'vsd-finding vsd-finding--hinweis'
  return 'vsd-finding vsd-finding--mangel'
}

function statusLabel(status: SpeechFinding['status']) {
  if (status === 'ok') return 'ok'
  if (status === 'hinweis') return 'Hinweis'
  return 'Mangel'
}

export function VideoSpeechDemo({
  videoName,
  videoUrl = '/Brandklar/videos/flur-test.mp4',
  onNeedVideo,
}: VideoSpeechDemoProps) {
  const [phase, setPhase] = useState<Phase>('idle')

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
            KI wertet Bild und gesprochene Funde aus (ASR, Schilder, Notausgänge).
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
          Bildframes und Sprache werden zusammengeführt…
        </p>
      ) : null}

      {phase === 'done' ? (
        <div className="vsd__result">
          <p className="vsd__klartext" role="status">
            {SPEECH_VIDEO_KLARTEXT}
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

            <div className="vsd__col vsd__col--card">
              <h3>Ergebnis</h3>
              <ul className="vsd__findings">
                {MOCK_SPEECH_FINDINGS.map((f) => (
                  <li key={f.id} className={statusClass(f.status)}>
                    <div className="vsd-finding__top">
                      <strong>{f.title}</strong>
                      <span>{statusLabel(f.status)}</span>
                    </div>
                    <p>{f.detail}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  )
}
