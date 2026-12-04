import { useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ADDRESS_TYPES,
  addressTypeLabel,
  createTermin,
  deleteCustomer,
  formatAddressLine,
  guepardoSchemaForUi,
  loadAkten,
  upcomingDue,
  upsertCustomer,
  upsertFromObjectFolder,
  ensureBegehung,
  type AddressTypeCode,
  type AkteCustomer,
  type AktenStoreState,
} from '../akten'
import { setActiveAkte } from '../akten/session'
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
  const [showTermin, setShowTermin] = useState(false)
  const [typeFilter, setTypeFilter] = useState<AddressTypeCode | 'all'>('all')
  const [form, setForm] = useState({
    name: '',
    shortName: '',
    addressType: 'C' as AddressTypeCode,
    street: '',
    zip: '',
    city: '',
    contactNote: '',
  })
  const [terminForm, setTerminForm] = useState({
    customerId: '',
    date: new Date().toISOString().slice(0, 10),
    title: 'Begehung',
    dueAt: '',
  })

  const schema = guepardoSchemaForUi()
  const due = useMemo(() => upcomingDue(akten, 90), [akten])
  const sortedCustomers = useMemo(() => {
    const list = [...akten.customers]
      .filter((c) => (typeFilter === 'all' ? true : c.addressType === typeFilter))
      .filter((c) => c.active !== false)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    return list
  }, [akten.customers, typeFilter])
  const termineSorted = useMemo(
    () => [...akten.termine].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 8),
    [akten.termine],
  )
  const protokolle = useMemo(() => akten.protokolle.slice(0, 6), [akten.protokolle])

  function openBegehung(customer: AkteCustomer, terminId?: string) {
    const address = customer.addresses[0]
    if (!address) return
    let state = akten
    let tid = terminId
    if (!tid) {
      const r = ensureBegehung(akten, customer, address)
      state = r.state
      tid = r.termin.id
      setAkten(state)
    }
    setActiveAkte({ customerId: customer.id, addressId: address.id, terminId: tid })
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
      setError('Name fehlt.')
      return
    }
    const { state } = upsertCustomer(akten, {
      name: form.name.startsWith('Demo') ? form.name : `Demo · ${form.name}`,
      shortName: form.shortName || undefined,
      addressType: form.addressType,
      street: form.street || 'Musterstraße 1',
      zip: form.zip || '00000',
      city: form.city || 'Musterstadt',
      country: 'DE',
      contactNote: form.contactNote || 'Demo-Adresse (Schema only)',
    })
    setAkten(state)
    setShowForm(false)
    setForm({
      name: '',
      shortName: '',
      addressType: 'C',
      street: '',
      zip: '',
      city: '',
      contactNote: '',
    })
    setError(null)
  }

  function saveTermin() {
    const customer = akten.customers.find((c) => c.id === terminForm.customerId)
    if (!customer?.addresses[0]) {
      setError('Kunde für Termin wählen.')
      return
    }
    const { state } = createTermin(akten, {
      customerId: customer.id,
      addressId: customer.addresses[0].id,
      date: terminForm.date,
      title: terminForm.title,
      objectLabel: customer.name,
      dueAt: terminForm.dueAt || undefined,
    })
    setAkten(state)
    setShowTermin(false)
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
        'Begehung Demo-Ordner',
      )
      setAkten(withBeg.state)
      setActiveAkte({
        customerId: seeded.customer.id,
        addressId: seeded.address.id,
        terminId: withBeg.termin.id,
      })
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
      setActiveAkte({
        customerId: seeded.customer.id,
        addressId: seeded.address.id,
      })
      navigate('/konzept')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ordner ungültig.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell step="home">
      <section className="hero hero--compact">
        <div className="hero__visual" aria-hidden />
        <h1 className="hero__brand">
          Brand<span>klar</span>
        </h1>
        <p className="hero__lead">Akten · Termine · Protokolle · 3D-Scan · KI-Abgleich.</p>
        <div className="home-actions" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn--primary" onClick={() => navigate('/begehung')}>
            3D-Scan / Probelauf öffnen
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/kundenportal')}>
            Kundenportal
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/protokoll')}>
            Begehungsprotokoll
          </button>
        </div>
      </section>

      <section className="akten-panel" aria-label="Nächste Termine">
        <div className="akten-panel__head">
          <h2>Termine</h2>
          <button
            type="button"
            className="btn btn--primary btn--small"
            onClick={() => {
              setTerminForm((f) => ({
                ...f,
                customerId: sortedCustomers[0]?.id ?? '',
              }))
              setShowTermin(true)
            }}
          >
            Termin planen
          </button>
        </div>
        {showTermin ? (
          <div className="akten-form">
            <div className="field">
              <label htmlFor="termin-kunde">Kunde</label>
              <select
                id="termin-kunde"
                value={terminForm.customerId}
                onChange={(e) => setTerminForm({ ...terminForm, customerId: e.target.value })}
              >
                {sortedCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="akten-form__row">
              <div className="field">
                <label htmlFor="termin-date">Datum</label>
                <input
                  id="termin-date"
                  type="date"
                  value={terminForm.date}
                  onChange={(e) => setTerminForm({ ...terminForm, date: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="termin-due">Prüftermin</label>
                <input
                  id="termin-due"
                  type="date"
                  value={terminForm.dueAt}
                  onChange={(e) => setTerminForm({ ...terminForm, dueAt: e.target.value })}
                />
              </div>
            </div>
            <div className="field">
              <label htmlFor="termin-title">Titel / Objekt</label>
              <input
                id="termin-title"
                value={terminForm.title}
                onChange={(e) => setTerminForm({ ...terminForm, title: e.target.value })}
              />
            </div>
            <div className="akten-form__actions">
              <button type="button" className="btn btn--primary" onClick={saveTermin}>
                Speichern
              </button>
              <button type="button" className="btn btn--ghost" onClick={() => setShowTermin(false)}>
                Abbrechen
              </button>
            </div>
          </div>
        ) : null}
        {termineSorted.length === 0 ? (
          <p className="akten-empty">Noch keine Termine.</p>
        ) : (
          <ul className="akten-list">
            {termineSorted.map((t) => {
              const c = akten.customers.find((x) => x.id === t.customerId)
              return (
                <li key={t.id} className="akten-list__item">
                  <button
                    type="button"
                    className="akten-list__main"
                    onClick={() => c && openBegehung(c, t.id)}
                  >
                    <strong>
                      {t.date} · {t.title}
                    </strong>
                    <span>
                      {c?.name ?? 'Kunde'} · {t.objectLabel} · {t.status}
                      {t.dueAt ? ` · fällig ${t.dueAt}` : ''}
                      {t.mediaKind && t.mediaKind !== 'keine' ? ` · ${t.mediaKind}` : ''}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
        {due.length ? (
          <p className="demo-note">
            Fälligkeiten (90 Tage): {due.map((d) => d.dueAt).join(', ')}
          </p>
        ) : null}
      </section>

      <section className="akten-panel" aria-label="Adressen">
        <div className="akten-panel__head">
          <h2>Adressen</h2>
          <button type="button" className="btn btn--primary btn--small" onClick={() => setShowForm(true)}>
            Neu (+)
          </button>
        </div>
        <div className="helper-row" role="group" aria-label="Adresstyp filtern">
          <button
            type="button"
            className={`chip ${typeFilter === 'all' ? 'chip--on' : ''}`}
            onClick={() => setTypeFilter('all')}
          >
            Alle
          </button>
          {ADDRESS_TYPES.map((t) => (
            <button
              key={t.code}
              type="button"
              className={`chip ${typeFilter === t.code ? 'chip--on' : ''}`}
              onClick={() => setTypeFilter(t.code)}
            >
              {t.label}
            </button>
          ))}
        </div>
        {showForm ? (
          <div className="akten-form">
            <div className="field">
              <label htmlFor="adr-type">Adr.Typ</label>
              <select
                id="adr-type"
                value={form.addressType}
                onChange={(e) =>
                  setForm({ ...form, addressType: e.target.value as AddressTypeCode })
                }
              >
                {ADDRESS_TYPES.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="kunde-name">Name (Demo)</label>
              <input
                id="kunde-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Demo-Name"
              />
            </div>
            <div className="field">
              <label htmlFor="kunde-short">Name kurz</label>
              <input
                id="kunde-short"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
              />
            </div>
            <div className="field">
              <label htmlFor="kunde-street">Straße</label>
              <input
                id="kunde-street"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="Musterstraße 1"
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
        <ul className="akten-list">
          {sortedCustomers.map((c) => {
            const adr = c.addresses[0]
            const hist = akten.historie.filter((h) => h.customerId === c.id).slice(0, 2)
            return (
              <li key={c.id} className="akten-list__item">
                <button type="button" className="akten-list__main" onClick={() => openBegehung(c)}>
                  <strong>
                    {c.name}
                    <span className="akten-type"> · {addressTypeLabel(c.addressType)}</span>
                    {c.isDemo !== false ? ' · Demo' : ''}
                  </strong>
                  <span>
                    {adr ? formatAddressLine(adr) : 'Keine Anschrift'}
                    {adr?.customerNo ? ` · Nr. ${adr.customerNo}` : ''}
                  </span>
                  {hist.length ? (
                    <span className="akten-list__meta">
                      Historie: {hist.map((h) => h.title).join(' · ')}
                    </span>
                  ) : (
                    <span className="akten-list__meta">Öffnen → Begehung / Termin</span>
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
      </section>

      <section className="akten-panel" aria-label="Protokolle">
        <div className="akten-panel__head">
          <h2>Protokolle</h2>
          <button type="button" className="btn btn--primary" onClick={() => navigate('/protokoll')}>
            Begehungsprotokoll öffnen
          </button>
        </div>
        {protokolle.length === 0 ? (
          <p className="akten-empty">
            Vorlage-Ansicht unter /protokoll · Nach der Analyse speicherst du hier den Mängelbericht.
          </p>
        ) : (
          <ul className="akten-list">
            {protokolle.map((p) => {
              const c = akten.customers.find((x) => x.id === p.customerId)
              const openMaengel = p.maengel.filter((m) => m.status !== 'erledigt').length
              return (
                <li key={p.id} className="akten-list__item">
                  <button
                    type="button"
                    className="akten-list__main"
                    onClick={() => navigate('/protokoll')}
                  >
                    <strong>{p.title}</strong>
                    <span>
                      {c?.name ?? 'Akte'} · {p.analyzedAt} · {p.scoreLabel}
                      {openMaengel ? ` · ${openMaengel} offen` : ' · Mängel erledigt'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        )}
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
            {busy ? 'Ordner wird geladen…' : 'Demo-Ordner laden'}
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
          Schema: Adresstypen {schema.addressTypes.map((t) => t.label).join(' · ')}. Workflow:{' '}
          {schema.workflow?.open ?? 'Adressen'}. Keine echten Kundendaten.
        </p>
      </section>
    </Shell>
  )
}
