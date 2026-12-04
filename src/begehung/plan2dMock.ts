/** Mock-Fundorte für 2D-Plan-Demo (kein echtes CV). */

export type PlanFindKind = 'gefunden' | 'vergessen' | 'prueffrist'

export type PlanFindSpot = {
  id: string
  label: string
  kind: PlanFindKind
  /** Prozent auf Grundriss: x = Länge, y = Breite */
  x: number
  y: number
  detail: string
  plaque?: string
  due?: string
}

export const PLAN2D_DIMS = { lengthM: 9, widthM: 4 } as const

export const PLAN2D_SPOTS: PlanFindSpot[] = [
  {
    id: 'fl-gefunden',
    label: 'Feuerlöscher PG6',
    kind: 'gefunden',
    x: 22,
    y: 28,
    detail: 'Nordwand · aus Video erkannt',
    plaque: 'PG6 · CO₂',
    due: '05.2026',
  },
  {
    id: 'nt-gefunden',
    label: 'Notausgangstür',
    kind: 'gefunden',
    x: 6,
    y: 50,
    detail: 'Stirnseite West · frei',
    plaque: 'EXIT',
    due: '01.2026',
  },
  {
    id: 'fl-prueffrist',
    label: 'Feuerlöscher Wasser',
    kind: 'prueffrist',
    x: 58,
    y: 72,
    detail: 'Südwand · Plakette gelesen',
    plaque: 'WA 6 · Typ Wasser',
    due: '03.2025',
  },
  {
    id: 'rwa-vergessen',
    label: 'RWA-Bedienstelle',
    kind: 'vergessen',
    x: 78,
    y: 35,
    detail: 'Soll laut Plan — im Video nicht angefahren',
  },
  {
    id: 'bt-vergessen',
    label: 'Brandschutztür Ost',
    kind: 'vergessen',
    x: 92,
    y: 50,
    detail: 'Soll laut Plan — nicht im Rundgang',
  },
]

export const PLAN2D_FLOW = [
  'Plan hinterlegt',
  'Video',
  'KI Plakette',
  'Plan + Protokoll',
] as const

export function findKindLabel(kind: PlanFindKind): string {
  if (kind === 'gefunden') return 'gefunden'
  if (kind === 'vergessen') return 'vergessen'
  return 'Prüffrist aus Plakette'
}

export function findKindColor(kind: PlanFindKind): string {
  if (kind === 'gefunden') return '#1f9d55'
  if (kind === 'vergessen') return '#d62828'
  return '#c47a00'
}
