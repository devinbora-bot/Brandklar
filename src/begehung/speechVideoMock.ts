/** Mock: Begehungsvideo + gesprochene Funde (Bild + Sprache). */

export type SpeechLine = {
  id: string
  t: string
  text: string
  source: 'sprache' | 'bild'
}

export type SpeechFinding = {
  id: string
  status: 'ok' | 'hinweis' | 'mangel'
  title: string
  detail: string
}

export const SPEECH_VIDEO_KLARTEXT = 'Video gesehen + Sprache gehört (Probelauf)'

export const MOCK_SPEECH_LINES: SpeechLine[] = [
  {
    id: 'l1',
    t: '00:12',
    text: 'Feuerlöscher übersehen an Maschine 3',
    source: 'sprache',
  },
  {
    id: 'l2',
    t: '00:28',
    text: 'Notausgang 5',
    source: 'sprache',
  },
  {
    id: 'l3',
    t: '00:41',
    text: 'Schild über NA 1 bis 4 sichtbar',
    source: 'bild',
  },
  {
    id: 'l4',
    t: '01:05',
    text: 'Feuerlöscher PG6 an Wand — Plakette ok',
    source: 'bild',
  },
]

export const MOCK_SPEECH_FINDINGS: SpeechFinding[] = [
  {
    id: 'f-asr',
    status: 'ok',
    title: 'ASR A2.2 · Löscherzahl',
    detail: 'ASR ok — keine neuen Löscher nötig (Soll/Ist stimmen).',
  },
  {
    id: 'f-schilder',
    status: 'hinweis',
    title: 'Schilderzustand',
    detail: 'Schilder neu — außer einem Feuerlöscher (alt / abgenutzt).',
  },
  {
    id: 'f-na',
    status: 'mangel',
    title: 'Notausgangsschilder',
    detail: 'Über jedem Notausgang ein Schild — außer Notausgang 5 (fehlt).',
  },
]
