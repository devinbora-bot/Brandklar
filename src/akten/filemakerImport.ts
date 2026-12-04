import { GUEPARDO_SCHEMA, type GuepardoSchemaPattern } from './types'
import type { AktenStoreState } from './types'

/**
 * Kein Import echter FileMaker-/Guepardo-Personen oder Firmen.
 * Schema aus public/filemaker-guepardo/schema-only.json (Struktur only).
 */
export async function tryImportFileMakerGuepardo(
  current: AktenStoreState,
): Promise<{
  state: AktenStoreState
  imported: number
  message: string
  schema: GuepardoSchemaPattern
}> {
  let schema = GUEPARDO_SCHEMA
  try {
    const res = await fetch('/filemaker-guepardo/schema-only.json', { cache: 'no-store' })
    if (res.ok) {
      const data = (await res.json()) as {
        note?: string
        addressTypes?: GuepardoSchemaPattern['addressTypes']
        fieldLabels?: { listColumns?: string[]; listFilters?: string[] }
        workflow?: GuepardoSchemaPattern['workflow']
      }
      schema = {
        ...GUEPARDO_SCHEMA,
        note: data.note ?? GUEPARDO_SCHEMA.note,
        addressTypes: data.addressTypes?.length
          ? (data.addressTypes as GuepardoSchemaPattern['addressTypes'])
          : GUEPARDO_SCHEMA.addressTypes,
        listColumns: data.fieldLabels?.listColumns ?? GUEPARDO_SCHEMA.listColumns,
        addressFields: data.fieldLabels?.listFilters?.slice(0, 12) ?? GUEPARDO_SCHEMA.addressFields,
        workflow: data.workflow ?? GUEPARDO_SCHEMA.workflow,
      }
    }
  } catch {
    /* Schema-Fallback */
  }
  return {
    state: current,
    imported: 0,
    message:
      'Guepardo-Schema geladen (Adresstypen Kunde/Lieferant/Objekt/Intern/Sonstige). Keine Kundendaten.',
    schema,
  }
}

export function guepardoSchemaForUi(): GuepardoSchemaPattern {
  return GUEPARDO_SCHEMA
}
