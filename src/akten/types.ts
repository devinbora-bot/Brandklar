/** Adressen nach Guepardo-Schema (ohne echte Kundendaten) */

export type AddressTypeCode = 'C' | 'S' | 'O' | 'I' | 'M'

export type AddressTypeLabel = 'Kunde' | 'Lieferant' | 'Objekt' | 'Intern' | 'Sonstige'

export const ADDRESS_TYPES: { code: AddressTypeCode; label: AddressTypeLabel }[] = [
  { code: 'C', label: 'Kunde' },
  { code: 'S', label: 'Lieferant' },
  { code: 'O', label: 'Objekt' },
  { code: 'I', label: 'Intern' },
  { code: 'M', label: 'Sonstige' },
]

export type AkteAddress = {
  id: string
  label: string
  street: string
  zip: string
  city: string
  country?: string
  /** optional externe ID (Schema-Platzhalter) */
  externalId?: string
  objectNr?: string
  customerNo?: string
}

/** Adresse = zentrale Entität (Guepardo Addresses); Typ Kunde/Objekt/… */
export type AkteCustomer = {
  id: string
  name: string
  shortName?: string
  addressType: AddressTypeCode
  contactNote?: string
  addresses: AkteAddress[]
  externalId?: string
  phone?: string
  mobile?: string
  active?: boolean
  updatedAt: string
  createdAt: string
  /** Demo-Kennzeichnung — nie echte FileMaker-Personen */
  isDemo?: boolean
}

export type MangelStatus = 'offen' | 'in_arbeit' | 'erledigt'

export type StoredMangel = {
  id: string
  title: string
  severity: 'kritisch' | 'hinweis' | 'ok'
  detail: string
  measure?: string
  status: MangelStatus
  sourceFindingId?: string
}

export type StoredProtokoll = {
  id: string
  customerId: string
  addressId: string
  terminId?: string
  title: string
  objectName: string
  analyzedAt: string
  scoreLabel: string
  summaryBad: string[]
  summaryGood: string[]
  maengel: StoredMangel[]
  createdAt: string
}

export type AkteTermin = {
  id: string
  customerId: string
  addressId: string
  /** yyyy-mm-dd */
  date: string
  title: string
  objectLabel: string
  status: 'geplant' | 'laufend' | 'erledigt'
  /** Fälligkeit Prüfvignette / nächste Prüfung */
  dueAt?: string
  mediaNote?: string
  mediaKind?: 'foto' | 'video' | 'keine'
  protokolId?: string
  updatedAt: string
  createdAt: string
}

/** Objekt-/Anlagen-Historie-Eintrag */
export type HistorieEntry = {
  id: string
  customerId: string
  addressId: string
  at: string
  kind: 'termin' | 'protokoll' | 'mangel' | 'notiz'
  title: string
  detail?: string
}

export type AktenStoreState = {
  version: 2
  customers: AkteCustomer[]
  termine: AkteTermin[]
  protokolle: StoredProtokoll[]
  historie: HistorieEntry[]
}

export type GuepardoSchemaPattern = {
  source: string
  note: string
  addressTypes: { code: AddressTypeCode; label: AddressTypeLabel }[]
  addressFields: string[]
  listColumns: string[]
  objectFields: string[]
  appointmentFields: string[]
  workflow?: { open: string; create: string }
}

export const GUEPARDO_SCHEMA: GuepardoSchemaPattern = {
  source: 'filemaker-guepardo',
  note: 'Nur Struktur — keine echten Kundendaten.',
  addressTypes: ADDRESS_TYPES,
  addressFields: [
    'Name',
    'Name kurz',
    'Adr.Typ',
    'Straße',
    'PLZ',
    'Ort',
    'Land',
    'Kunde Nr.',
    'Objekt Nr.',
    'Telefon',
    'Mobil',
  ],
  listColumns: ['Name', 'Adr.Typ', 'Straße', 'Land', 'PLZ', 'Ort', 'Telefon', 'Kunde Nr.'],
  objectFields: ['Objekt', 'Objekt Nr.', 'Adresse', 'Anlage'],
  appointmentFields: ['Termin', 'Datum', 'Kunde', 'Objekt', 'Prüftermin', 'Status'],
  workflow: {
    open: 'Hauptmenü → Adressen → Filter/Liste → Detail',
    create: 'Adressen → Plus (+) → Typ setzen → speichern',
  },
}

export function addressTypeLabel(code: AddressTypeCode): AddressTypeLabel {
  return ADDRESS_TYPES.find((t) => t.code === code)?.label ?? 'Sonstige'
}
