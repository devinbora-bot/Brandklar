import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  deleteCustomer,
  ensureBegehung,
  formatAddressLine,
  loadAkten,
  tryImportFileMakerGuepardo,
  upsertCustomer,
  upsertFromObjectFolder,
  type AkteCustomer,
  type AktenStoreState,
} from '../akten'
import { Shell } from '../components/Shell'
import { useInspection } from '../InspectionContext'
import { loadBundledBrandklarFolder, loadFolderFromFileList } from '../folderPackage'

export function HomePage() {
  const navigate = useNavigate()
  const { resetAll, applyFolder, setConcept } = useInspection()
  const dirRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [akten, setAkten] = useState<AktenStoreState>(() => loadAkten())
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    name: '',
    street: '',
    zip: '',
    city: '',
    contactNote: '',
  })
  const [importNote, setImportNote] = useState<string | null>(null)

  useEffect(() => {
    void tryImportFileMakerGuepardo(loadAkten()).then((r) => {
      if (r.imported > 0) {
        setAkten(r.state)
        setImportNote(r.message)
      }
    })
  }, [])

  const sortedCustomers = useMemo(
    () =>
      [...akten.customers].sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      ),
    [akten.customers],
  )

  function openBegehung(customer: AkteCustomer) {
    const address = customer.addresses[0]
    if (!address) return
    const { state } = ensureBegehung(akten, customer, address)
    setAkten(state)
    resetAll()
    setConcept({
      objectName: customer.name,
      address: formatAddressLine(address),
      inspector: '',
      conceptText: '',
      sourceLabel: `Akte · ${customer.name}`,
    })
    navigate('/konzept')
  }

  function saveNewCustomer() {
    if (!form.name.trim()) {
      setError('Kundenname fehlt.')
      return
    }
    const { state } = upsertCustomer(akten, {
      name: form.name,
      street: form.street,
      zip: form.zip,
      city: form.city,
      contactNote: form.contactNote,
    })
    setAkten(state)
    setShowForm(false)
    setForm({ name: '', street: '', zip: '', city: '', contactNote: '' })
    setError(null)
  }

  async function loadDesktopBundle() {
    setBusy(true)
    setError(null)
    try {
      resetAll()
      const loaded = await loadBundledBrandklarFolder()
      applyFolder(loaded)
      const seeded = upsertFromObjectFolder(
        loadAkten(),
        loaded.manifest.objectName,
        loaded.manifest.address,
      )
      const withBeg = ensureBegehung(
        seeded.state,
        seeded.customer,
        seeded.address,
        loaded.manifest.label,
      )
      setAkten(withBeg.state)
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
      const seeded = upsertFromObjectFolder(
        loadAkten(),
        loaded.manifest.objectName,
        loaded.manifest.address,
      )
      setAkten(seeded.state)
      navigate('/konzept')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ordner ungültig.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell step="home" showBrand={false}>
      <section className="hero hero--compact">
        <div className="hero__visual" aria-hidden />
        <h1 className="hero__brand">
          Brand<span>klar</span>
        </h1>
        <p className="hero__lead">Akten · Begehung · Abgleich Konzept / Pläne / Abnahme.</p>
      </section>

      <section className="akten-panel" aria-label="Kundenakten">
        <div className="akten-panel__head">
          <h2>Kunden &amp; Adressen</h2>
          <button type="button" className="btn btn--primary btn--small" onClick={() => setShowForm(true)}>
            Neue Akte
          </button>
        </div>

        {showForm ? (
          <div className="akten-form">
            <div className="field">
              <label htmlFor="kunde-name">Kunde / Objekt</label>
              <input
                id="kunde-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="z. B. Oknal Handels GmbH"
              />
            </div>
            <div className="field">
              <label htmlFor="kunde-street">Straße</label>
              <input
                id="kunde-street"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="Straße Nr."
              />
            </div>
            <div className="akten-form__row">
              <div className="field">
                <label htmlFor="kunde-zip">PLZ</label>
                <input
                  id="kunde-zip"
                  value={form.zip}
                  onChange={(e) => setForm({ ...form, zip: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="kunde-city">Ort</label>
                <input
                  id="kunde-city"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="kunde-note">Notiz</label>
              <input
                id="kunde-note"
                value={form.contactNote}
                onChange={(e) => setForm({ ...form, contactNote: e.target.value })}
                placeholder="optional"
              />
            </div>
            <div className="akten-form__actions">
              <button type="button" className="btn btn--primary" onClick={saveNewCustomer}>
                Speichern
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setShowForm(false)}>
                Abbrechen
              </button>
            </div>
          </div>
        ) : null}

        {sortedCustomers.length === 0 ? (
          <p className="akten-empty">Noch keine Akten. Kunde anlegen oder Ordner laden.</p>
        ) : (
          <ul className="akten-list">
            {sortedCustomers.map((c) => {
              const adr = c.addresses[0]
              const beg = akten.begehungen.find((b) => b.customerId === c.id)
              return (
                <li key={c.id} className="akten-list__item">
                  <button type="button" className="akten-list__main" onClick={() => openBegehung(c)}>
                    <strong>{c.name}</strong>
                    <span>{adr ? formatAddressLine(adr) : 'Keine Adresse'}</span>
                    {beg ? (
                      <span className="akten-list__meta">
                        Begehung {beg.status}
                        {beg.lastSummary ? ` · ${beg.lastSummary}` : ''}
                      </span>
                    ) : (
                      <span className="akten-list__meta">Akte öffnen → Begehung</span>
                    )}
                  </button>
                  <button
                    type="button"
                    className="akten-list__delete"
                    aria-label={`${c.name} löschen`}
                    onClick={() => setAkten(deleteCustomer(akten, c.id))}
                  >
                    ×
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {importNote ? <p className="demo-note">{importNote}</p> : null}
      </section>

      <section className="akten-panel akten-panel--secondary" aria-label="Begehung starten">
        <h2>Begehung mit Unterlagen</h2>
        <div className="home-actions home-actions--stack">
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
            Ordner wählen…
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
          Ordner: Konzept, Pläne, Abnahme. FileMaker/Guepardo-Import erscheint automatisch, sobald
          der Export liegt.
        </p>
      </section>
    </Shell>
  )
}
