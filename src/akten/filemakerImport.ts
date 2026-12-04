import { GUEPARDO_SCHEMA, type GuepardoSchemaPattern } from './types'
import type { AktenStoreState } from './types'

/**
 * Kein Import echter FileMaker-/Guepardo-Personen oder Firmen.
 * Liefert nur das Struktur-/Cacheln-Muster für die UI.
 */
export async function tryImportFileMakerGuepardo(
  current: AktenStoreState,
): Promise<{
  state: AktenStoreState
  imported: number
  message: string
  schema: GuepardoSchemaPattern
}> {
  // Bewusst kein Fetch von Kundendaten — auch wenn export.json existiert.
  return {
    state: current,
    imported: 0,
    message:
      'Guepardo: nur Feldstruktur aktiv (Adressen/Objekt/Termin). Keine echten Kundendaten importiert.',
    schema: GUEPARDO_SCHEMA,
  }
}

export function guepardoSchemaForUi(): GuepardoSchemaPattern {
  return GUEPARDO_SCHEMA
}
