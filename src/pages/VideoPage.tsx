import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { formatFileSize, simulateDuration } from '../mockAnalysis'

export function VideoPage() {
  const navigate = useNavigate()
  const { concept, video, setVideo } = useInspection()

  function onFile(file: File | null) {
    if (!file) return
    setVideo({
      fileName: file.name,
      sizeLabel: formatFileSize(file.size),
      durationHint: simulateDuration(file.name),
    })
  }

  function useDemo() {
    setVideo({
      fileName: 'begehung-nordfluegel.mp4',
      sizeLabel: '48,2 MB',
      durationHint: 'ca. 2:36 Min.',
    })
  }

  return (
    <Shell step="video">
      <h1 className="section-title">Video hochladen</h1>
      <p className="section-lead">
        Lade die Begehung für{' '}
        <strong style={{ color: 'var(--text)' }}>{concept.objectName || 'dein Objekt'}</strong>{' '}
        hoch. Die KI-Auswertung ist im Prototyp simuliert — die Demo-Findings sind realistisch.
      </p>

      <div className="upload-zone">
        <input
          type="file"
          accept="video/*,.mp4,.mov,.webm"
          aria-label="Video auswählen"
          onChange={(e) => onFile(e.target.files?.[0] ?? null)}
        />
        <strong>Video auswählen</strong>
        <p>MP4, MOV oder WebM — vom Handy oder Desktop.</p>
      </div>

      {video ? (
        <div className="file-meta" aria-live="polite">
          <strong>{video.fileName}</strong>
          <span>
            {video.sizeLabel} · {video.durationHint}
          </span>
        </div>
      ) : (
        <div className="helper-row" style={{ marginTop: 14 }}>
          <button type="button" className="chip" onClick={useDemo}>
            Demo-Video verwenden
          </button>
        </div>
      )}

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary"
          disabled={!video}
          onClick={() => navigate('/analyse')}
        >
          Analyse starten
        </button>
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/konzept')}>
          Zurück
        </button>
      </div>
    </Shell>
  )
}
