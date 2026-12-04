/** Demo-Pins für 3D-Begehung — Oknal/anonym, keine echten Kundendaten. */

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
  /** Prozentposition im Viewport (Boden-Ebene) */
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

export const DEMO_PINS: BegehungPin[] = [
  {
    id: 'pin-fl-1',
    kind: 'feuerloescher',
    label: 'Feuerlöscher PG6',
    x: 22,
    y: 58,
    z: 1,
    location: 'Halle EG · Wand Achse B / Säule 4',
    maintenanceLast: '05.2025',
    maintenanceNext: '05.2026',
    status: 'ok',
    ocrText: 'MAINTENANCE OK — NEXT: MAY 2026',
    ocrCropLabel: 'Prüfplakette Feuerlöscher',
  },
  {
    id: 'pin-rwa-1',
    kind: 'rwa',
    label: 'RWA-Gerät',
    x: 48,
    y: 28,
    z: 3,
    location: 'Halle EG · Zone Fertig 1 · Decke',
    maintenanceLast: '06.2024',
    maintenanceNext: '06.2026',
    status: 'faellig',
    ocrText: 'RWA UNIT · NEXT SERVICE: JUN 2026',
    ocrCropLabel: 'RWA-Geräteplakette',
  },
  {
    id: 'pin-dk-1',
    kind: 'dachkuppel',
    label: 'Dachkuppel / Lichtkuppel',
    x: 62,
    y: 22,
    z: 3,
    location: 'Halle EG · Dachfeld C2',
    maintenanceLast: '11.2024',
    maintenanceNext: '11.2026',
    status: 'ok',
    ocrText: 'ROOFLIGHT ID DK-C2 · INSPECTED 11/24',
    ocrCropLabel: 'Kuppel-Kennzeichnung',
  },
  {
    id: 'pin-bt-1',
    kind: 'brandschutztor',
    label: 'Brandschutztor',
    x: 78,
    y: 52,
    z: 1,
    location: 'Halle EG · Brandabschnitt T2',
    maintenanceLast: 'ungeprüft',
    maintenanceNext: 'offen',
    status: 'ueberfaellig',
    ocrText: 'FIRE DOOR · NO VALID TAG',
    ocrCropLabel: 'Tor-Schild (fehlt / unleserlich)',
  },
  {
    id: 'pin-nl-1',
    kind: 'notausgangslicht',
    label: 'Notausgangsleuchte',
    x: 35,
    y: 40,
    z: 2,
    location: 'Flur EG · Richtung Ausgang Ost',
    maintenanceLast: '03.2025',
    maintenanceNext: '03.2026',
    status: 'ok',
    ocrText: 'EXIT LIGHT · TEST OK 03/25',
    ocrCropLabel: 'Leuchten-Etikett',
  },
  {
    id: 'pin-nt-1',
    kind: 'notausgangstuer',
    label: 'Notausgangstür',
    x: 12,
    y: 70,
    z: 1,
    location: 'Halle EG · Notausgang Ost',
    maintenanceLast: '01.2025',
    maintenanceNext: '01.2026',
    status: 'ok',
    ocrText: 'EXIT DOOR · FREE PATH OK',
    ocrCropLabel: 'Türschild Notausgang',
  },
  {
    id: 'pin-fs-1',
    kind: 'feuerloeschschild',
    label: 'Feuerlöschschild',
    x: 28,
    y: 50,
    z: 2,
    location: 'Halle EG · über Löscher Säule 4',
    maintenanceLast: '—',
    maintenanceNext: 'sichtbar',
    status: 'ok',
    ocrText: 'ISO 7010 F001 · FIRE EXTINGUISHER',
    ocrCropLabel: 'Schild OCR',
  },
  {
    id: 'pin-rs-1',
    kind: 'rwa-schild',
    label: 'RWA-Schild',
    x: 55,
    y: 36,
    z: 2,
    location: 'Halle EG · Bedienstelle RWA',
    maintenanceLast: '—',
    maintenanceNext: 'sichtbar',
    status: 'ok',
    ocrText: 'RWA CONTROL · ZONE FERTIG 1',
    ocrCropLabel: 'RWA-Hinweisschild',
  },
  {
    id: 'pin-na-1',
    kind: 'rwa-notausloese',
    label: 'RWA-Notauslösekasten',
    x: 70,
    y: 44,
    z: 1,
    location: 'Halle EG · Wand neben Hauptportal',
    maintenanceLast: '06.2024',
    maintenanceNext: 'überfällig',
    status: 'ueberfaellig',
    ocrText: 'MANUAL RELEASE · NEXT DUE: OVERDUE',
    ocrCropLabel: 'Notauslöse-Plakette',
  },
]
