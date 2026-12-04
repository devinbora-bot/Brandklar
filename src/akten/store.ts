import type {
  AkteAddress,
  AkteBegehungMeta,
  AkteCustomer,
  AktenStoreState,
} from './types'

const KEY = 'brandklar.akten.v1'

function nowIso() {
  return new Date().toISOString()
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function empty(): AktenStoreState {
  return { version: 1, customers: [], begehungen: [] }
}

export function loadAkten(): AktenStoreState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return empty()
    const parsed = JSON.parse(raw) as AktenStoreState
    if (parsed?.version !== 1 || !Array.isArray(parsed.customers)) return empty()
    return {
      version: 1,
      customers: parsed.customers,
      begehungen: Array.isArray(parsed.begehungen) ? parsed.begehungen : [],
    }
  } catch {
    return empty()
  }
}

export function saveAkten(state: AktenStoreState) {
  localStorage.setItem(KEY, JSON.stringify(state))
}

export function upsertCustomer(
  state: AktenStoreState,
  input: {
    id?: string
    name: string
    contactNote?: string
    street: string
    zip: string
    city: string
    addressLabel?: string
    externalId?: string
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
    externalId: existing?.addresses[0]?.externalId,
  }
  const customer: AkteCustomer = {
    id: existing?.id ?? uid('kunde'),
    name: input.name.trim(),
    contactNote: input.contactNote?.trim() || undefined,
    addresses: [address, ...(existing?.addresses.slice(1) ?? [])],
    externalId: input.externalId ?? existing?.externalId,
    createdAt: existing?.createdAt ?? ts,
    updatedAt: ts,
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
    begehungen: state.begehungen.filter((b) => b.customerId !== customerId),
  }
  saveAkten(next)
  return next
}

export function formatAddressLine(a: AkteAddress): string {
  const line = [a.street, [a.zip, a.city].filter(Boolean).join(' ')].filter(Boolean).join(', ')
  return line || a.label
}

export function ensureBegehung(
  state: AktenStoreState,
  customer: AkteCustomer,
  address: AkteAddress,
  title?: string,
): { state: AktenStoreState; begehung: AkteBegehungMeta } {
  const existing = state.begehungen.find(
    (b) =>
      b.customerId === customer.id &&
      b.addressId === address.id &&
      (b.status === 'offen' || b.status === 'laufend'),
  )
  if (existing) {
    const begehung = {
      ...existing,
      status: 'laufend' as const,
      updatedAt: nowIso(),
      title: title?.trim() || existing.title,
    }
    const next = {
      ...state,
      begehungen: state.begehungen.map((b) => (b.id === begehung.id ? begehung : b)),
    }
    saveAkten(next)
    return { state: next, begehung }
  }
  const begehung: AkteBegehungMeta = {
    id: uid('beg'),
    customerId: customer.id,
    addressId: address.id,
    title: title?.trim() || `Begehung · ${customer.name}`,
    status: 'laufend',
    updatedAt: nowIso(),
  }
  const next = { ...state, begehungen: [begehung, ...state.begehungen] }
  saveAkten(next)
  return { state: next, begehung }
}

export function touchBegehungSummary(
  state: AktenStoreState,
  begehungId: string,
  summary: string,
): AktenStoreState {
  const next = {
    ...state,
    begehungen: state.begehungen.map((b) =>
      b.id === begehungId
        ? { ...b, lastSummary: summary, updatedAt: nowIso(), status: 'abgeschlossen' as const }
        : b,
    ),
  }
  saveAkten(next)
  return next
}

/** Seed aus geladenem Objektordner (Oknal o. Ä.) */
export function upsertFromObjectFolder(
  state: AktenStoreState,
  objectName: string,
  address: string,
): { state: AktenStoreState; customer: AkteCustomer; address: AkteAddress } {
  const parts = address.split(',').map((s) => s.trim())
  const street = parts[0] ?? ''
  const zipCity = parts.slice(1).join(', ')
  const zipMatch = zipCity.match(/^(\d{4,5})\s+(.+)$/)
  const zip = zipMatch?.[1] ?? ''
  const city = zipMatch?.[2] ?? zipCity
  const existing = state.customers.find(
    (c) => c.name.toLowerCase() === objectName.toLowerCase() || c.name.includes('Oknal'),
  )
  return upsertCustomer(state, {
    id: existing?.id,
    name: objectName || 'Objekt',
    street,
    zip,
    city,
    addressLabel: 'Objekt',
  })
}
