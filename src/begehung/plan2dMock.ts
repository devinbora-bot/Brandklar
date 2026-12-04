/** Mock-Fundorte / KI-Symbole für 2D-Plan-Demo (kein echtes CV). */

export type PlanFindKind = 'gefunden' | 'vergessen' | 'prueffrist'

export type PlanSymbolKind =
  | 'feuerloescher'
  | 'feuerloescher_fahrbar'
  | 'feuerloeschdecke'
  | 'mittel_brandbekaempfung'
  | 'rwa_geraet'
  | 'rwa_notausloeser'
  | 'notausgang'
  | 'brandschutztuer'
  | 'bma_bedientaster'
  | 'bma_brandmeldetelefon'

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
    label: 'Brandschutztor Ost',
    kind: 'vergessen',
    symbol: 'brandschutztuer',
    x: 92,
    y: 50,
    detail: 'Soll laut Plan — nicht im Rundgang',
    video: {
      seen: false,
      typeLabel: 'Brandschutztor',
      note: 'Kein Video-Frame · Nachfahren nötig',
    },
  },
  {
    id: 'fld-gefunden',
    label: 'Feuerlöschdecke',
    kind: 'gefunden',
    symbol: 'feuerloeschdecke',
    x: 14,
    y: 78,
    detail: 'Nordost · Decke F016',
    plaque: 'F016 · Feuerlöschdecke',
    due: '09.2026',
    video: {
      seen: true,
      typeLabel: 'Feuerlöschdecke (ISO F016)',
      plaque: 'FIRE BLANKET · NEXT: SEP 2026',
      due: '09.2026',
      note: 'Schild F016 im Video erkannt',
    },
  },
  {
    id: 'mittel-f004',
    label: 'Mittel zur Brandbekämpfung',
    kind: 'gefunden',
    symbol: 'mittel_brandbekaempfung',
    x: 42,
    y: 18,
    detail: 'Sammelstelle · F004',
    plaque: 'F004 · Mittel/Geräte',
    due: '07.2026',
    video: {
      seen: true,
      typeLabel: 'Mittel zur Brandbekämpfung (ISO F004)',
      plaque: 'FIRE FIGHTING EQUIPMENT · NEXT: JUL 2026',
      due: '07.2026',
      note: 'Sammelschild F004 erkannt',
    },
  },
  {
    id: 'bma-bedientaster',
    label: 'BMA-Bedientaster',
    kind: 'gefunden',
    symbol: 'bma_bedientaster',
    x: 86,
    y: 22,
    detail: 'Wand · Handfeuermelder F005',
    plaque: 'F005 · BMA',
    due: '04.2026',
    video: {
      seen: true,
      typeLabel: 'BMA-Bedientaster / Handfeuermelder (ISO F005)',
      plaque: 'MANUAL CALL POINT · NEXT: APR 2026',
      due: '04.2026',
      note: 'Bedientaster im Video erkannt',
    },
  },
  {
    id: 'bma-telefon',
    label: 'Brandmeldetelefon',
    kind: 'gefunden',
    symbol: 'bma_brandmeldetelefon',
    x: 86,
    y: 78,
    detail: 'Neben Eingang · F006',
    plaque: 'F006 · Brandmeldetelefon',
    due: '11.2026',
    video: {
      seen: true,
      typeLabel: 'Brandmeldetelefon (ISO F006)',
      plaque: 'FIRE TELEPHONE · NEXT: NOV 2026',
      due: '11.2026',
      note: 'Telefon im Video erkannt',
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
  if (symbol === 'feuerloeschdecke') return 'F016'
  if (symbol === 'mittel_brandbekaempfung') return 'F004'
  if (symbol === 'rwa_geraet') return 'RWA'
  if (symbol === 'rwa_notausloeser') return 'NAU'
  if (symbol === 'notausgang') return 'NA'
  if (symbol === 'bma_bedientaster') return 'F005'
  if (symbol === 'bma_brandmeldetelefon') return 'F006'
  return 'BT'
}

export function symbolTitle(symbol: PlanSymbolKind): string {
  if (symbol === 'feuerloescher') return 'Feuerlöscher'
  if (symbol === 'feuerloescher_fahrbar') return 'Fahrbarer Feuerlöscher'
  if (symbol === 'feuerloeschdecke') return 'Feuerlöschdecke'
  if (symbol === 'mittel_brandbekaempfung') return 'Mittel zur Brandbekämpfung'
  if (symbol === 'rwa_geraet') return 'RWA-Rauchabzugsgerät'
  if (symbol === 'rwa_notausloeser') return 'RWA-Notauslöser'
  if (symbol === 'notausgang') return 'Notausgang'
  if (symbol === 'bma_bedientaster') return 'BMA-Bedientaster'
  if (symbol === 'bma_brandmeldetelefon') return 'Brandmeldetelefon'
  return 'Brandschutztor'
}
