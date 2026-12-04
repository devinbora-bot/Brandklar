import { loadAkten, saveAkten, upsertCustomer } from './store'
import type { AktenStoreState, FileMakerGuepardoExport } from './types'

/**
 * Lädt FileMaker-/Guepardo-Export aus public/filemaker-guepardo/export.json
 * (Mac-Worker-Drop wird dorthin gespiegelt, sobald vorhanden).
 */
export async function tryImportFileMakerGuepardo(
  current: AktenStoreState,
): Promise<{ state: AktenStoreState; imported: number; message: string }> {
  try {
    const res = await fetch('/filemaker-guepardo/export.json', { cache: 'no-store' })
    if (!res.ok) {
      return {
        state: current,
        imported: 0,
        message: 'Noch kein FileMaker-/Guepardo-Export hinterlegt.',
      }
    }
    const data = (await res.json()) as FileMakerGuepardoExport
    const list = data.customers ?? []
    if (!list.length) {
      return { state: current, imported: 0, message: 'Export ohne Kunden.' }
    }

    let state = loadAkten()
    let imported = 0
    for (const c of list) {
      if (!c.name?.trim()) continue
      const existing = state.customers.find(
        (x) =>
          (c.externalId && x.externalId === c.externalId) ||
          x.name.toLowerCase() === c.name.trim().toLowerCase(),
      )
      const adr = c.addresses?.[0]
      const result = upsertCustomer(state, {
        id: existing?.id,
        name: c.name,
        contactNote: c.contactNote,
        street: adr?.street ?? '',
        zip: adr?.zip ?? '',
        city: adr?.city ?? '',
        addressLabel: adr?.label ?? 'Standort',
        externalId: c.externalId,
      })
      state = {
        ...result.state,
        customers: result.state.customers.map((cust) =>
          cust.id === result.customer.id
            ? {
                ...cust,
                externalId: c.externalId ?? cust.externalId,
                addresses: cust.addresses.map((a, i) =>
                  i === 0 ? { ...a, externalId: adr?.externalId ?? a.externalId } : a,
                ),
              }
            : cust,
        ),
      }
      saveAkten(state)
      imported += 1
    }

    return {
      state,
      imported,
      message: `${imported} Kunde(n) aus FileMaker/Guepardo übernommen.`,
    }
  } catch {
    return {
      state: current,
      imported: 0,
      message: 'FileMaker-Import fehlgeschlagen oder Datei fehlt.',
    }
  }
}
