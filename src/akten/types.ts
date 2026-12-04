/** Kundenakte — Guepardo-Strukturmuster (ohne echte Kundendaten) */

export type AkteAddress = {
  id: string
  label: string
  street: string
  zip: string
  city: string
  /** optional externe ID (Schema-Platzhalter) */
  externalId?: string
  objectNr?: string
}

export type AkteCustomer = {
  id: string
  name: string
  contactNote?: string
  addresses: AkteAddress[]
  externalId?: string
  phone?: string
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

/** Nur Feldstruktur — keine Personen/Firmen aus FileMaker */
export type GuepardoSchemaPattern = {
  source: 'guepardo-structure-only'
  note: string
  addressFields: string[]
  objectFields: string[]
  appointmentFields: string[]
}

export const GUEPARDO_SCHEMA: GuepardoSchemaPattern = {
  source: 'guepardo-structure-only',
  note: 'Nur Cacheln-/Listen-Muster aus Guepardo (Adressen-Felder). Keine echten Kundendaten.',
  addressFields: [
    'Kunde',
    'Kunde Nr.',
    'Straße',
    'PLZ',
    'Ort',
    'Objekt Nr.',
    'Telefon',
    'Mobil',
    'Name kurz',
  ],
  objectFields: ['Objekt', 'Objekt Nr.', 'Adresse', 'Anlage'],
  appointmentFields: ['Termin', 'Datum', 'Kunde', 'Objekt', 'Prüftermin', 'Status'],
}
