import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { loadBundledBrandklarFolder, loadFolderFromFileList } from '../folderPackage'

export function HomePage() {
  const navigate = useNavigate()
  const { resetAll, applyFolder } = useInspection()
  const dirRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function loadDesktopBundle() {
    setBusy(true)
    setError(null)
    try {
      resetAll()
      const loaded = await loadBundledBrandklarFolder()
      applyFolder(loaded)
      navigate('/konzept')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ordner konnte nicht geladen werden.')
    } finally {
      setBusy(false)
    }
  }

  async function onDirPicked(files: FileList | null) {
    if (!files || files.length === 0) return
    setBusy(true)
    setError(null)
    try {
      resetAll()
      const loaded = await loadFolderFromFileList(files)
      applyFolder(loaded)
      navigate('/konzept')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ordner ungültig.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell step="home" showBrand={false}>
      <section className="hero">
        <div className="hero__visual" aria-hidden />
        <h1 className="hero__brand">
          Brand<span>klar</span>
        </h1>
        <p className="hero__lead">
          Plan und Konzept aus dem Objektordner laden, prüfen, Mängel sofort verstehen — vor Ort
          und ohne Schulungsaufwand.
        </p>
        <div className="home-actions">
          <button
            type="button"
            className="btn btn--primary"
            disabled={busy}
            onClick={() => void loadDesktopBundle()}
          >
            {busy ? 'Ordner wird geladen…' : 'Desktop-Ordner Brandklar laden'}
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={busy}
            onClick={() => dirRef.current?.click()}
          >
            Ordner vom Desktop wählen…
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            disabled={busy}
            onClick={() => {
              resetAll()
              navigate('/konzept')
            }}
          >
            Manuell starten
          </button>
          <button
            type="button"
            className="btn btn--ghost"
            disabled={busy}
            onClick={() => navigate('/wissen')}
          >
            Brandschutz-Wissen
          </button>
        </div>
        <input
          ref={dirRef}
          type="file"
          multiple
          hidden
          aria-label="Ordner auswählen"
          {...({ webkitdirectory: '', directory: '' } as Record<string, string>)}
          onChange={(e) => void onDirPicked(e.target.files)}
        />
        {error ? <p className="form-error">{error}</p> : null}
        <p className="demo-note">
          Ordner liegt unter <code>Desktop/Brandklar</code> (Konzept, EG/OG-Pläne, Abnahme). Danach
          in der App weiter bis zur Analyse — der Report kommt aus der App.
        </p>
      </section>
    </Shell>
  )
}
