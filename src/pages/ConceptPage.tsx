import { useNavigate } from 'react-router-dom'
import { displayFileName } from '../akten'
import { QuantityPanel } from '../components/QuantityPanel'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { sampleConceptFill } from '../mockAnalysis'

export function ConceptPage() {
  const navigate = useNavigate()
  const { concept, setConcept, folder, quantities } = useInspection()

  const canContinue =
    concept.objectName.trim().length > 1 && concept.conceptText.trim().length > 20

  function onFile(file: File | null) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '')
      setConcept({
        ...concept,
        conceptText: text.slice(0, 12000),
        sourceLabel: file.name,
      })
    }
    reader.readAsText(file)
  }

  return (
    <Shell step="konzept">
      <h1 className="section-title">Brandschutzkonzept</h1>
      <p className="section-lead">
        Hinterlege Objektinfos und das Konzept — als Text oder Datei. Die Analyse nutzt das später
        als Maßstab.
      </p>

      {folder ? (
        <div className="link-banner" role="status" style={{ marginBottom: 16 }}>
          <strong>Ordner geladen</strong>
          <span>
            {folder.label} · {folder.desktopPath} · {folder.fileNames.length} Dateien
          </span>
        </div>
      ) : null}

      {quantities ? (
        <div style={{ marginBottom: 20 }}>
          <h2 className="subhead">Sofort aus dem Konzept gelesen</h2>
          <QuantityPanel quantities={quantities} mode="konzept" />
        </div>
      ) : null}

      <div className="stack">
        <div className="field">
          <label htmlFor="objectName">Objektname</label>
          <input
            id="objectName"
            value={concept.objectName}
            onChange={(e) => setConcept({ ...concept, objectName: e.target.value })}
            placeholder="z. B. Bürogebäude Nordflügel"
            autoComplete="organization"
          />
        </div>
        <div className="field">
          <label htmlFor="address">Adresse</label>
          <input
            id="address"
            value={concept.address}
            onChange={(e) => setConcept({ ...concept, address: e.target.value })}
            placeholder="Straße, PLZ Ort"
            autoComplete="street-address"
          />
        </div>
        <div className="field">
          <label htmlFor="inspector">Prüfer:in</label>
          <input
            id="inspector"
            value={concept.inspector}
            onChange={(e) => setConcept({ ...concept, inspector: e.target.value })}
            placeholder="Name"
            autoComplete="name"
          />
        </div>
        <div className="field">
          <label htmlFor="conceptText">Konzept / Vorgaben</label>
          <textarea
            id="conceptText"
            value={concept.conceptText}
            onChange={(e) =>
              setConcept({
                ...concept,
                conceptText: e.target.value,
                sourceLabel: concept.sourceLabel || 'Eingefügter Text',
              })
            }
            placeholder="Text einfügen oder unten eine Datei wählen…"
          />
        </div>

        <div className="upload-zone">
          <input
            type="file"
            accept=".txt,.md,.csv,text/plain"
            aria-label="Konzeptdatei hochladen"
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
          />
          <strong>Textdatei hochladen</strong>
          <p>TXT oder MD — Inhalt erscheint im Feld oben.</p>
        </div>

        {concept.sourceLabel ? (
          <p className="demo-note">Quelle: {displayFileName(concept.sourceLabel)}</p>
        ) : null}

        <div className="helper-row">
          <button
            type="button"
            className="chip"
            onClick={() => setConcept(sampleConceptFill())}
          >
            Demo-Konzept laden
          </button>
        </div>
      </div>

      <div className="actions">
        <button
          type="button"
          className="btn btn--primary"
          disabled={!canContinue}
          onClick={() => navigate('/bereich')}
        >
          Weiter zum Bereich
        </button>
        {folder ? (
          <button
            type="button"
            className="btn btn--secondary"
            disabled={!canContinue}
            onClick={() => navigate('/analyse')}
          >
            Analyse Konzept/Pläne (ohne Video)
          </button>
        ) : null}
        <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
          Abbrechen
        </button>
      </div>
    </Shell>
  )
}
