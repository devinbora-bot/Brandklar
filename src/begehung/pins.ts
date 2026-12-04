/** Demo-Pins für 3D-Begehung — Oknal EG (anonym), an Plan-Koordinaten. */

export type PinKind =
  | 'feuerloescher'
  | 'rwa'
  | 'dachkuppel'
  | 'brandschutztor'
  | 'notausgangslicht'
  | 'notausgangstuer'
  | 'feuerloeschschild'
  | 'rwa-schild'
  | 'rwa-notausloese'

export type BegehungPin = {
  id: string
  kind: PinKind
  label: string
  /** Prozent auf Grundriss: x = Länge (0–100), y = Breite (0–100) */
  x: number
  y: number
  z: number
  location: string
  maintenanceLast: string
  maintenanceNext: string
  status: 'ok' | 'faellig' | 'ueberfaellig'
  ocrText: string
  ocrCropLabel: string
}

/** Oknal Halle aus Konzept: 86,5 m × 24 m */
export const HALL_METRICS = {
  lengthM: 86.5,
  widthM: 24,
  heightM: 8,
  floorPlanUrl: '/Brandklar/vorschau/halle-eg.png',
  videoUrl: '/Brandklar/videos/flur-test.mp4',
}

export type RoomProfileId = 'flur' | 'halle'

export const ROOM_PROFILES: Record<
  RoomProfileId,
  { id: RoomProfileId; label: string; lengthM: number; widthM: number; heightM: number; note: string }
> = {
  flur: {
    id: 'flur',
    label: 'Raum-Profil Flur',
    lengthM: 14,
    widthM: 2.2,
    heightM: 2.8,
    note: 'schmal/hoch — passt eher zu Flur-Testclip',
  },
  halle: {
    id: 'halle',
    label: 'Halle Oknal',
    lengthM: HALL_METRICS.lengthM,
    widthM: HALL_METRICS.widthM,
    heightM: HALL_METRICS.heightM,
    note: '86,5 × 24 m aus Konzept/Plan',
  },
}

export function defaultProfileForVideo(videoName: string | null | undefined): RoomProfileId {
  if (videoName && /flur/i.test(videoName)) return 'flur'
  return 'halle'
}

export const PIN_KIND_META: Record<
  PinKind,
  { short: string; color: string; accent: string }
> = {
  feuerloescher: { short: 'FL', color: '#e23d2d', accent: '#ff6b5a' },
  rwa: { short: 'RWA', color: '#f0a202', accent: '#ffc857' },
  dachkuppel: { short: 'DK', color: '#2ec4b6', accent: '#7ef0e4' },
  brandschutztor: { short: 'BT', color: '#c45c26', accent: '#ff8c42' },
  notausgangslicht: { short: 'NL', color: '#3dba7a', accent: '#6dffb0' },
  notausgangstuer: { short: 'NT', color: '#1f9d55', accent: '#5ae88a' },
  feuerloeschschild: { short: 'FS', color: '#d62828', accent: '#ff5c5c' },
  'rwa-schild': { short: 'RS', color: '#e09f3e', accent: '#ffd166' },
  'rwa-notausloese': { short: 'NA', color: '#ff6b35', accent: '#ff9f1c' },
}

/** Pins entlang der Hallenlängsachse / Eingang / RWA-Zonen (EG-Plan). */
export const DEMO_PINS: BegehungPin[] = [
  {
    id: 'pin-nt-1',
    kind: 'notausgangstuer',
    label: 'Notausgangstür Eingang',
    x: 6,
    y: 48,
    z: 1,
    location: 'Halle EG · Eingang / Stirnseite West',
    maintenanceLast: '01.2025',
    maintenanceNext: '01.2026',
    status: 'ok',
    ocrText: 'EXIT DOOR · FREE PATH OK',
    ocrCropLabel: 'Türschild Notausgang',
  },
  {
    id: 'pin-nl-1',
    kind: 'notausgangslicht',
    label: 'Notausgangsleuchte',
    x: 12,
    y: 42,
    z: 2,
    location: 'Halle EG · Fluchtweg Richtung Eingang',
    maintenanceLast: '03.2025',
    maintenanceNext: '03.2026',
    status: 'ok',
    ocrText: 'EXIT LIGHT · TEST OK 03/25',
    ocrCropLabel: 'Leuchten-Etikett',
  },
  {
    id: 'pin-fl-1',
    kind: 'feuerloescher',
    label: 'Feuerlöscher PG6',
    x: 28,
    y: 18,
    z: 1,
    location: 'Halle EG · Nordwand / Achse Materiallager',
    maintenanceLast: '05.2025',
    maintenanceNext: '05.2026',
    status: 'ok',
    ocrText: 'MAINTENANCE OK — NEXT: MAY 2026',
    ocrCropLabel: 'Prüfplakette Feuerlöscher',
  },
  {
    id: 'pin-fs-1',
    kind: 'feuerloeschschild',
    label: 'Feuerlöschschild',
    x: 28,
    y: 22,
    z: 2,
    location: 'Halle EG · über Löscher Nordwand',
    maintenanceLast: '—',
    maintenanceNext: 'sichtbar',
    status: 'ok',
    ocrText: 'ISO 7010 F001 · FIRE EXTINGUISHER',
    ocrCropLabel: 'Schild OCR',
  },
  {
    id: 'pin-rwa-1',
    kind: 'rwa',
    label: 'RWA-Gerät Fertig 1',
    x: 45,
    y: 55,
    z: 3,
    location: 'Halle EG · Zone Fertig 1 · Decke',
    maintenanceLast: '06.2024',
    maintenanceNext: '06.2026',
    status: 'faellig',
    ocrText: 'RWA UNIT · NEXT SERVICE: JUN 2026',
    ocrCropLabel: 'RWA-Geräteplakette',
  },
  {
    id: 'pin-rs-1',
    kind: 'rwa-schild',
    label: 'RWA-Schild',
    x: 48,
    y: 72,
    z: 2,
    location: 'Halle EG · Bedienstelle Südwand',
    maintenanceLast: '—',
    maintenanceNext: 'sichtbar',
    status: 'ok',
    ocrText: 'RWA CONTROL · ZONE FERTIG 1',
    ocrCropLabel: 'RWA-Hinweisschild',
  },
  {
    id: 'pin-dk-1',
    kind: 'dachkuppel',
    label: 'Dachkuppel / Lichtkuppel',
    x: 62,
    y: 40,
    z: 3,
    location: 'Halle EG · Dachfeld mittig Ost',
    maintenanceLast: '11.2024',
    maintenanceNext: '11.2026',
    status: 'ok',
    ocrText: 'ROOFLIGHT ID DK-C2 · INSPECTED 11/24',
    ocrCropLabel: 'Kuppel-Kennzeichnung',
  },
  {
    id: 'pin-na-1',
    kind: 'rwa-notausloese',
    label: 'RWA-Notauslösekasten',
    x: 72,
    y: 78,
    z: 1,
    location: 'Halle EG · Wand nahe Außentor Ost',
    maintenanceLast: '06.2024',
    maintenanceNext: 'überfällig',
    status: 'ueberfaellig',
    ocrText: 'MANUAL RELEASE · NEXT DUE: OVERDUE',
    ocrCropLabel: 'Notauslöse-Plakette',
  },
  {
    id: 'pin-bt-1',
    kind: 'brandschutztor',
    label: 'Brandschutztor',
    x: 88,
    y: 50,
    z: 1,
    location: 'Halle EG · Brandabschnitt Ost / T2',
    maintenanceLast: 'ungeprüft',
    maintenanceNext: 'offen',
    status: 'ueberfaellig',
    ocrText: 'FIRE DOOR · NO VALID TAG',
    ocrCropLabel: 'Tor-Schild (fehlt / unleserlich)',
  },
]
