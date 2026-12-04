/** Kundenakte — Guepardo-/FileMaker-kompatible Kundenebene */

export type AkteAddress = {
  id: string
  label: string
  street: string
  zip: string
  city: string
  /** optional FileMaker-/Guepardo-ID */
  externalId?: string
}

export type AkteCustomer = {
  id: string
  name: string
  contactNote?: string
  addresses: AkteAddress[]
  externalId?: string
  updatedAt: string
  createdAt: string
}

export type AkteBegehungMeta = {
  id: string
  customerId: string
  addressId: string
  title: string
  status: 'offen' | 'laufend' | 'abgeschlossen'
  updatedAt: string
  /** Kurznotiz aus letzter Analyse */
  lastSummary?: string
}

export type AktenStoreState = {
  version: 1
  customers: AkteCustomer[]
  begehungen: AkteBegehungMeta[]
}

export type FileMakerGuepardoExport = {
  source?: string
  exportedAt?: string
  customers?: Array<{
    externalId?: string
    name: string
    contactNote?: string
    addresses?: Array<{
      externalId?: string
      label?: string
      street?: string
      zip?: string
      city?: string
    }>
  }>
}
