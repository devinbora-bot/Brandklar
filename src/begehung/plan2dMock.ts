/** Mock-Fundorte / KI-Symbole für 2D-Plan-Demo (kein echtes CV). */

export type PlanFindKind = 'gefunden' | 'vergessen' | 'prueffrist'

export type PlanSymbolKind =
  | 'feuerloescher'
  | 'feuerloescher_fahrbar'
  | 'rwa_geraet'
  | 'rwa_notausloeser'
  | 'notausgang'
  | 'brandschutztuer'

/** @deprecated alias — alte Daten nutzten „rwa“ für Notauslöser */
export type PlanSymbolKindLegacy = PlanSymbolKind | 'rwa'

export type PlanVideoSight = {
  seen: boolean
  typeLabel: string
  plaque?: string
  due?: string
  note: string
}

export type PlanFindSpot = {
  id: string
  label: string
  kind: PlanFindKind
  symbol: PlanSymbolKind
  /** Prozent auf Grundriss: x = Länge, y = Breite */
  x: number
  y: number
  detail: string
  plaque?: string
  due?: string
  /** Was die KI im Video gesehen hat (Mock) */
  video: PlanVideoSight
}

export const PLAN2D_DIMS = { lengthM: 9, widthM: 4 } as const

/** Demo-Highlight: Klick öffnet Panel mit Video-Sicht */
export const DEMO_SPOT_ID = 'rwa-bienfeld'

export const PLAN2D_SPOTS: PlanFindSpot[] = [
  {
    id: 'fl-gefunden',
    label: 'Feuerlöscher PG6',
    kind: 'gefunden',
    symbol: 'feuerloescher',
    x: 22,
    y: 28,
    detail: 'Nordwand · aus Video erkannt',
    plaque: 'PG6 · CO₂',
    due: '05.2026',
    video: {
      seen: true,
      typeLabel: 'Feuerlöscher PG6 (CO₂)',
      plaque: 'MAINTENANCE OK — NEXT: MAY 2026',
      due: '05.2026',
      note: 'Plakette im Video lesbar · Status gefunden',
    },
  },
  {
    id: 'nt-gefunden',
    label: 'Notausgangstür',
    kind: 'gefunden',
    symbol: 'notausgang',
    x: 6,
    y: 50,
    detail: 'Stirnseite West · frei',
    plaque: 'EXIT',
    due: '01.2026',
    video: {
      seen: true,
      typeLabel: 'Notausgangstür',
      plaque: 'EXIT DOOR · FREE PATH OK',
      due: '01.2026',
      note: 'Fluchtweg frei · Schild erkannt',
    },
  },
  {
    id: DEMO_SPOT_ID,
    label: 'RWA Bienfeld',
    kind: 'gefunden',
    symbol: 'rwa_geraet',
    x: 48,
    y: 38,
    detail: 'Zone Mitte · Demo-Klickziel · RWA-Gerät / Rauchabzug',
    plaque: 'RWA Bienfeld · Zone Fertig 1',
    due: '06.2026',
    video: {
      seen: true,
      typeLabel: 'RWA-Rauchabzugsgerät Bienfeld',
      plaque: 'RWA BIENFELD · NEXT SERVICE: JUN 2026',
      due: '06.2026',
      note: 'Im Video angefahren · Typ und Prüffrist aus Plakette gelesen',
    },
  },
  {
    id: 'fl-prueffrist',
    label: 'Feuerlöscher Wasser',
    kind: 'prueffrist',
    symbol: 'feuerloescher',
    x: 58,
    y: 72,
    detail: 'Südwand · Plakette gelesen',
    plaque: 'WA 6 · Typ Wasser',
    due: '03.2025',
    video: {
      seen: true,
      typeLabel: 'Feuerlöscher Wasser 6',
      plaque: 'WA 6 · DUE: MAR 2025',
      due: '03.2025',
      note: 'Gefunden, aber Prüffrist überschritten',
    },
  },
  {
    id: 'fl-fahrbar',
    label: 'Fahrbarer Feuerlöscher',
    kind: 'gefunden',
    symbol: 'feuerloescher_fahrbar',
    x: 35,
    y: 78,
    detail: 'Frei im Raum · fahrbar F009',
    plaque: 'CO₂ fahrbar · F009',
    due: '08.2026',
    video: {
      seen: true,
      typeLabel: 'Fahrbarer Feuerlöscher (ISO F009)',
      plaque: 'WHEELED EXTINGUISHER · NEXT: AUG 2026',
      due: '08.2026',
      note: 'Fahrgerät im Video erkannt · Schild F009',
    },
  },
  {
    id: 'rwa-notausloeser',
    label: 'RWA-Notauslösestation',
    kind: 'gefunden',
    symbol: 'rwa_notausloeser',
    x: 68,
    y: 62,
    detail: 'Wand · Notauslöser (Schnürle)',
    plaque: 'RWA MANUAL RELEASE',
    due: '06.2026',
    video: {
      seen: true,
      typeLabel: 'RWA-Notauslösestation',
      plaque: 'MANUAL RELEASE · NEXT: JUN 2026',
      due: '06.2026',
      note: 'Notauslöser im Video erkannt',
    },
  },
  {
    id: 'rwa-vergessen',
    label: 'RWA-Bedienstelle',
    kind: 'vergessen',
    symbol: 'rwa_notausloeser',
    x: 78,
    y: 35,
    detail: 'Soll laut Fluchtwegplan — im Video nicht angefahren',
    video: {
      seen: false,
      typeLabel: 'RWA-Notauslöser (Soll)',
      note: 'Im Video nicht gesehen · als vergessen markiert',
    },
  },
  {
    id: 'bt-vergessen',
    label: 'Brandschutztür Ost',
    kind: 'vergessen',
    symbol: 'brandschutztuer',
    x: 92,
    y: 50,
    detail: 'Soll laut Plan — nicht im Rundgang',
    video: {
      seen: false,
      typeLabel: 'Brandschutztür',
      note: 'Kein Video-Frame · Nachfahren nötig',
    },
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

export function symbolShort(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'FL'
  if (symbol === 'feuerloescher_fahrbar') return 'F009'
  if (symbol === 'rwa_geraet') return 'RWA'
  if (symbol === 'rwa_notausloeser') return 'NAU'
  if (symbol === 'notausgang') return 'NA'
  return 'BT'
}

export function symbolTitle(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'Feuerlöscher'
  if (symbol === 'feuerloescher_fahrbar') return 'Fahrbarer Feuerlöscher'
  if (symbol === 'rwa_geraet') return 'RWA-Rauchabzugsgerät'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslöser'
  if (symbol === 'notausgang') return 'Notausgang'
  return 'Brandschutztür'
}
