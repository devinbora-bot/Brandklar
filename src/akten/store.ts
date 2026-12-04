import type {
  AddressTypeCode,
  AkteAddress,
  AkteCustomer,
  AkteTermin,
  AktenStoreState,
  HistorieEntry,
  MangelStatus,
  StoredMangel,
  StoredProtokoll,
} from './types'
import type { AnalysisResult, ConceptData, Finding } from '../types'

const KEY = 'brandklar.akten.v2'
const LEGACY_KEY = 'brandklar.akten.v1'

function nowIso() {
  return new Date().toISOString()
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function migrateLegacy(): AktenStoreState | null {
  try {
    const raw = localStorage.getItem(LEGACY_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as {
      customers?: AkteCustomer[]
      begehungen?: Array<{
        id: string
        customerId: string
        addressId: string
        title: string
        status: string
        updatedAt: string
        lastSummary?: string
      }>
    }
    if (!Array.isArray(parsed.customers)) return null
    const termine: AkteTermin[] = (parsed.begehungen ?? []).map((b) => ({
      id: b.id,
      customerId: b.customerId,
      addressId: b.addressId,
      date: b.updatedAt.slice(0, 10),
      title: b.title,
      objectLabel: b.title,
      status:
        b.status === 'abgeschlossen'
          ? 'erledigt'
          : b.status === 'laufend'
            ? 'laufend'
            : 'geplant',
      updatedAt: b.updatedAt,
      createdAt: b.updatedAt,
    }))
    return {
      version: 2,
      customers: parsed.customers.map((c) => ({
        ...c,
        addressType: (c as AkteCustomer).addressType ?? 'C',
        isDemo: c.isDemo ?? true,
        active: c.active ?? true,
      })),
      termine,
      protokolle: [],
      historie: [],
    }
  } catch {
    return null
  }
}

/** Demo-Akte — bewusst fiktiv, kein FileMaker-Import */
export function demoSeed(): AktenStoreState {
  const ts = nowIso()
  const customer: AkteCustomer = {
    id: 'kunde_demo_oknal',
    name: 'Demo · Fertigungshalle (Muster)',
    shortName: 'Demo-Halle',
    addressType: 'O',
    contactNote: 'Nur Demodaten — kein echter FileMaker-Kunde',
    isDemo: true,
    active: true,
    phone: '',
    addresses: [
      {
        id: 'adr_demo_1',
        label: 'Standort',
        street: 'Musterstraße 1',
        zip: '00000',
        city: 'Musterstadt',
        country: 'DE',
        objectNr: 'OBJ-DEMO',
        customerNo: 'DEMO-001',
      },
    ],
    createdAt: ts,
    updatedAt: ts,
  }
  const termin: AkteTermin = {
    id: 'termin_demo_1',
    customerId: customer.id,
    addressId: customer.addresses[0].id,
    date: ts.slice(0, 10),
    title: 'Begehung Demo',
    objectLabel: customer.name,
    status: 'geplant',
    dueAt: addDays(ts.slice(0, 10), 30),
    mediaKind: 'keine',
    createdAt: ts,
    updatedAt: ts,
  }
  return {
    version: 2,
    customers: [customer],
    termine: [termin],
    protokolle: [],
    historie: [
      {
        id: uid('hist'),
        customerId: customer.id,
        addressId: customer.addresses[0].id,
        at: ts,
        kind: 'notiz',
        title: 'Demo-Akte angelegt',
        detail: 'Struktur nach Guepardo-Muster, ohne echte Personen.',
      },
    ],
  }
}

function addDays(yyyyMmDd: string, days: number): string {
  const d = new Date(yyyyMmDd + 'T12:00:00')
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function loadAkten(): AktenStoreState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as AktenStoreState
      if (parsed?.version === 2 && Array.isArray(parsed.customers)) {
        return {
          version: 2,
          customers: parsed.customers.map((c) => ({
            ...c,
            addressType: c.addressType ?? 'C',
            active: c.active ?? true,
            isDemo: c.isDemo ?? true,
          })),
          termine: Array.isArray(parsed.termine) ? parsed.termine : [],
          protokolle: Array.isArray(parsed.protokolle) ? parsed.protokolle : [],
          historie: Array.isArray(parsed.historie) ? parsed.historie : [],
        }
      }
    }
    const migrated = migrateLegacy()
    if (migrated) {
      saveAkten(migrated)
      return migrated
    }
    const seed = demoSeed()
    saveAkten(seed)
    return seed
  } catch {
    return demoSeed()
  }
}

export function saveAkten(state: AktenStoreState) {
  localStorage.setItem(KEY, JSON.stringify({ ...state, version: 2 }))
}

export function upsertCustomer(
  state: AktenStoreState,
  input: {
    id?: string
    name: string
    shortName?: string
    addressType?: AddressTypeCode
    contactNote?: string
    street: string
    zip: string
    city: string
    country?: string
    addressLabel?: string
    phone?: string
    mobile?: string
    objectNr?: string
    customerNo?: string
  },
): { state: AktenStoreState; customer: AkteCustomer; address: AkteAddress } {
  const ts = nowIso()
  const existing = input.id ? state.customers.find((c) => c.id === input.id) : undefined
  const address: AkteAddress = {
    id: existing?.addresses[0]?.id ?? uid('adr'),
    label: input.addressLabel?.trim() || 'Standort',
    street: input.street.trim(),
    zip: input.zip.trim(),
    city: input.city.trim(),
    country: input.country ?? existing?.addresses[0]?.country ?? 'DE',
    objectNr: input.objectNr ?? existing?.addresses[0]?.objectNr,
    customerNo: input.customerNo ?? existing?.addresses[0]?.customerNo,
  }
  const customer: AkteCustomer = {
    id: existing?.id ?? uid('adr'),
    name: input.name.trim(),
    shortName: input.shortName?.trim() || existing?.shortName,
    addressType: input.addressType ?? existing?.addressType ?? 'C',
    contactNote: input.contactNote?.trim() || undefined,
    phone: input.phone?.trim() || existing?.phone,
    mobile: input.mobile?.trim() || existing?.mobile,
    active: existing?.active ?? true,
    addresses: [address, ...(existing?.addresses.slice(1) ?? [])],
    createdAt: existing?.createdAt ?? ts,
    updatedAt: ts,
    isDemo: existing?.isDemo ?? true,
  }
  const customers = existing
    ? state.customers.map((c) => (c.id === customer.id ? customer : c))
    : [customer, ...state.customers]
  const next = { ...state, customers }
  saveAkten(next)
  return { state: next, customer, address }
}

export function deleteCustomer(state: AktenStoreState, customerId: string): AktenStoreState {
  const next: AktenStoreState = {
    ...state,
    customers: state.customers.filter((c) => c.id !== customerId),
    termine: state.termine.filter((t) => t.customerId !== customerId),
    protokolle: state.protokolle.filter((p) => p.customerId !== customerId),
    historie: state.historie.filter((h) => h.customerId !== customerId),
  }
  saveAkten(next)
  return next
}

export function formatAddressLine(a: AkteAddress): string {
  const line = [a.street, [a.zip, a.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  return line || a.label
}

export function createTermin(
  state: AktenStoreState,
  input: {
    customerId: string
    addressId: string
    date: string
    title: string
    objectLabel: string
    dueAt?: string
  },
): { state: AktenStoreState; termin: AkteTermin } {
  const ts = nowIso()
  const termin: AkteTermin = {
    id: uid('termin'),
    customerId: input.customerId,
    addressId: input.addressId,
    date: input.date,
    title: input.title.trim() || 'Begehung',
    objectLabel: input.objectLabel.trim(),
    status: 'geplant',
    dueAt: input.dueAt,
    mediaKind: 'keine',
    createdAt: ts,
    updatedAt: ts,
  }
  const hist: HistorieEntry = {
    id: uid('hist'),
    customerId: input.customerId,
    addressId: input.addressId,
    at: ts,
    kind: 'termin',
    title: `Termin geplant: ${termin.title}`,
    detail: termin.date,
  }
  const next = {
    ...state,
    termine: [termin, ...state.termine],
    historie: [hist, ...state.historie],
  }
  saveAkten(next)
  return { state: next, termin }
}

export function updateTermin(
  state: AktenStoreState,
  terminId: string,
  patch: Partial<AkteTermin>,
): AktenStoreState {
  const next = {
    ...state,
    termine: state.termine.map((t) =>
      t.id === terminId ? { ...t, ...patch, updatedAt: nowIso() } : t,
    ),
  }
  saveAkten(next)
  return next
}

export function attachMediaToTermin(
  state: AktenStoreState,
  terminId: string,
  kind: 'foto' | 'video',
  note: string,
): AktenStoreState {
  return updateTermin(state, terminId, { mediaKind: kind, mediaNote: note })
}

function findingToMangel(f: Finding): StoredMangel {
  return {
    id: uid('mangel'),
    title: f.title,
    severity: f.severity,
    detail: f.detail,
    measure: f.measure,
    status: f.severity === 'ok' ? 'erledigt' : 'offen',
    sourceFindingId: f.id,
  }
}

export function saveProtokollFromAnalysis(
  state: AktenStoreState,
  input: {
    customerId: string
    addressId: string
    terminId?: string
    concept: ConceptData
    result: AnalysisResult
  },
): { state: AktenStoreState; protokoll: StoredProtokoll } {
  const ts = nowIso()
  const maengel = input.result.findings
    .filter((f) => f.severity !== 'ok')
    .map(findingToMangel)
  const protokoll: StoredProtokoll = {
    id: uid('prot'),
    customerId: input.customerId,
    addressId: input.addressId,
    terminId: input.terminId,
    title: `Protokoll · ${input.concept.objectName || 'Objekt'}`,
    objectName: input.concept.objectName || 'Objekt',
    analyzedAt: input.result.analyzedAt,
    scoreLabel: input.result.scoreLabel,
    summaryBad: input.result.summaryBad,
    summaryGood: input.result.summaryGood,
    maengel,
    createdAt: ts,
  }
  const hist: HistorieEntry = {
    id: uid('hist'),
    customerId: input.customerId,
    addressId: input.addressId,
    at: ts,
    kind: 'protokoll',
    title: protokoll.title,
    detail: `${maengel.length} Mangel/Mängel · ${protokoll.scoreLabel}`,
  }
  let termine = state.termine
  if (input.terminId) {
    termine = termine.map((t) =>
      t.id === input.terminId
        ? {
            ...t,
            status: 'erledigt' as const,
            protokolId: protokoll.id,
            updatedAt: ts,
          }
        : t,
    )
  }
  const next = {
    ...state,
    protokolle: [protokoll, ...state.protokolle],
    historie: [hist, ...state.historie],
    termine,
  }
  saveAkten(next)
  return { state: next, protokoll }
}

export function setMangelStatus(
  state: AktenStoreState,
  protokollId: string,
  mangelId: string,
  status: MangelStatus,
): AktenStoreState {
  const next = {
    ...state,
    protokolle: state.protokolle.map((p) =>
      p.id !== protokollId
        ? p
        : {
            ...p,
            maengel: p.maengel.map((m) => (m.id === mangelId ? { ...m, status } : m)),
          },
    ),
  }
  const p = next.protokolle.find((x) => x.id === protokollId)
  const m = p?.maengel.find((x) => x.id === mangelId)
  if (p && m) {
    next.historie = [
      {
        id: uid('hist'),
        customerId: p.customerId,
        addressId: p.addressId,
        at: nowIso(),
        kind: 'mangel',
        title: `Mangel ${status}: ${m.title}`,
      },
      ...next.historie,
    ]
  }
  saveAkten(next)
  return next
}

export function exportProtokollText(p: StoredProtokoll, customerName: string): string {
  const lines = [
    `Brandklar Protokoll`,
    `Kunde: ${customerName}`,
    `Objekt: ${p.objectName}`,
    `Analyse: ${p.analyzedAt}`,
    `Ergebnis: ${p.scoreLabel}`,
    '',
    'Mängel:',
    ...p.maengel.map(
      (m) =>
        `- [${m.severity}/${m.status}] ${m.title}: ${m.detail}` +
        (m.measure ? ` → ${m.measure}` : ''),
    ),
    '',
    'Positiv:',
    ...p.summaryGood.map((s) => `- ${s}`),
  ]
  return lines.join('\n')
}

export function upsertFromObjectFolder(
  state: AktenStoreState,
  objectName: string,
  address: string,
): { state: AktenStoreState; customer: AkteCustomer; address: AkteAddress } {
  const parts = address.split(',').map((s) => s.trim())
  const street = parts[0] ?? 'Musterstraße 1'
  const zipCity = parts.slice(1).join(', ')
  const zipMatch = zipCity.match(/^(\d{4,5})\s+(.+)$/)
  // Demo-Adressen nur — keine echten Firmendaten speichern
  return upsertCustomer(state, {
    id: state.customers.find((c) => c.id === 'kunde_demo_oknal')?.id,
    name: objectName.includes('Oknal')
      ? 'Demo · Fertigungshalle (Muster)'
      : `Demo · ${objectName || 'Objekt'}`,
    shortName: 'Demo-Objekt',
    addressType: 'O',
    street: street.includes('Bleicherei') ? 'Musterstraße 1' : street || 'Musterstraße 1',
    zip: zipMatch?.[1] && !address.includes('Bleicherei') ? zipMatch[1] : '00000',
    city:
      zipMatch?.[2] && !address.includes('Steinfurt') && !address.includes('Bleicherei')
        ? zipMatch[2]
        : 'Musterstadt',
    country: 'DE',
    addressLabel: 'Standort',
    objectNr: 'OBJ-DEMO',
    customerNo: 'DEMO-001',
    contactNote: 'Demo aus Ordneranalyse — keine FileMaker-Personen',
  })
}

/** @deprecated Begehung → Termin */
export function ensureBegehung(
  state: AktenStoreState,
  customer: AkteCustomer,
  address: AkteAddress,
  title?: string,
): { state: AktenStoreState; termin: AkteTermin } {
  const open = state.termine.find(
    (t) =>
      t.customerId === customer.id &&
      t.addressId === address.id &&
      (t.status === 'geplant' || t.status === 'laufend'),
  )
  if (open) {
    const next = updateTermin(state, open.id, {
      status: 'laufend',
      title: title?.trim() || open.title,
    })
    return { state: next, termin: next.termine.find((t) => t.id === open.id)! }
  }
  return createTermin(state, {
    customerId: customer.id,
    addressId: address.id,
    date: nowIso().slice(0, 10),
    title: title?.trim() || `Begehung · ${customer.name}`,
    objectLabel: customer.name,
    dueAt: addDays(nowIso().slice(0, 10), 365),
  })
}

export function touchBegehungSummary(
  state: AktenStoreState,
  terminId: string,
  summary: string,
): AktenStoreState {
  return updateTermin(state, terminId, {
    status: 'erledigt',
    title: state.termine.find((t) => t.id === terminId)?.title ?? 'Begehung',
    mediaNote: summary,
  })
}

export function upcomingDue(state: AktenStoreState, withinDays = 60): AkteTermin[] {
  const today = nowIso().slice(0, 10)
  const limit = addDays(today, withinDays)
  return state.termine
    .filter((t) => t.dueAt && t.dueAt >= today && t.dueAt <= limit)
    .sort((a, b) => (a.dueAt! > b.dueAt! ? 1 : -1))
}
