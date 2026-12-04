/** Gefährdungsbeurteilung — aus Begehungsprotokoll abgeleitet (Demo). */

export type GbuPrioritaet = 'hoch' | 'mittel' | 'niedrig'

export type GbuRow = {
  id: string
  gefaehrdung: string
  betroffene: string
  massnahme: string
  prioritaet: GbuPrioritaet
  frist: string
  bezugMangelId: string
  ort?: string
  norm?: string
}

export type GefaehrdungsbeurteilungDemo = {
  titel: string
  datum: string
  objekt: {
    name: string
    street: string
    zipCity: string
    bereich: string
  }
  quelle: string
  disclaimer: string
  rows: GbuRow[]
  zusammenfassung: string
}
