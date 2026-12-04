import { BRANDSCHUTZ_REGELN, KNOWLEDGE_META, getRule } from '../knowledge'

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
  /** Nur aus Ansage vs. KI zusätzlich ohne Ansage */
  origin: 'gesprochen' | 'ki'
  refs: string[]
}

export type NormenCheckItem = {
  id: string
  title: string
  detail: string
  status: 'ok' | 'hinweis' | 'mangel'
  /** Regel-IDs aus der Wissensbasis */
  ruleIds: string[]
  refs: string[]
}

export const SPEECH_VIDEO_KLARTEXT = 'Video gesehen + Sprache gehört (Probelauf)'

export const KNOWLEDGE_HINT =
  `Wissensbasis hinterlegt (v${KNOWLEDGE_META.version}): ASR A2.2 · DIN ISO 7010 · DIN 18232 u. a. — ${BRANDSCHUTZ_REGELN.length} Regeln. KI prüft auch ohne Ansage (Vergessen abfangen).`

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
    id: 'f-masch3',
    status: 'hinweis',
    title: 'Feuerlöscher Maschine 3',
    detail: 'Angesagt: „übersehen an Maschine 3“ — Standort im Video nicht angefahren.',
    origin: 'gesprochen',
    refs: ['ASR A2.2', 'Begehungspraxis'],
  },
  {
    id: 'f-na5-spoken',
    status: 'mangel',
    title: 'Notausgang 5',
    detail: 'Angesagt — Schild über NA 5 fehlt (ISO E002).',
    origin: 'gesprochen',
    refs: ['ASR A1.3', 'DIN ISO 7010'],
  },
  {
    id: 'f-asr',
    status: 'ok',
    title: 'ASR A2.2 · Löscherzahl',
    detail: 'ASR ok — keine neuen Löscher nötig (Soll/Ist stimmen). KI ohne Ansage geprüft.',
    origin: 'ki',
    refs: ['ASR A2.2'],
  },
  {
    id: 'f-schilder',
    status: 'hinweis',
    title: 'Schilderzustand',
    detail: 'Schilder neu — außer einem Feuerlöscher (alt / abgenutzt).',
    origin: 'ki',
    refs: ['ASR A1.3', 'DIN ISO 7010'],
  },
  {
    id: 'f-prueffrist',
    status: 'hinweis',
    title: 'Prüffristen (Plaketten)',
    detail: 'Ein Löscher: Plakette fällig — ohne Ansage aus Bild/Plakette erkannt.',
    origin: 'ki',
    refs: ['DIN 14406', 'Begehungspraxis'],
  },
  {
    id: 'f-rwa',
    status: 'ok',
    title: 'RWA Bedienstelle',
    detail: 'RWA-Notauslöser zugänglich — Abgleich DIN 18232 ohne Ansage.',
    origin: 'ki',
    refs: ['DIN 18232'],
  },
]

/** Normen-Check auch ohne Ansage — an Wissensregeln gekoppelt. */
export const MOCK_NORMEN_CHECK: NormenCheckItem[] = [
  {
    id: 'n-loecher',
    title: 'Löscherzahl / LE (ASR A2.2)',
    detail: getRule('fl-le-bedarf')?.rule ?? 'Löschmitteleinheiten gegen Konzept prüfen.',
    status: 'ok',
    ruleIds: ['fl-le-bedarf', 'fl-laufweg-20m'],
    refs: ['ASR A2.2'],
  },
  {
    id: 'n-na-schild',
    title: 'Schilder über Notausgängen',
    detail:
      'Über NA 1–4 Schild vorhanden; NA 5 ohne Schild — Vergessen auch ohne Ansage erkennbar.',
    status: 'mangel',
    ruleIds: ['kz-sichtbar', 'kz-einheitlich'],
    refs: ['ASR A1.3', 'DIN ISO 7010'],
  },
  {
    id: 'n-prueffrist',
    title: 'Prüffristen Feuerlöscher',
    detail: getRule('fl-pruefung')?.rule ?? 'Plaketten und Wartungszustand prüfen.',
    status: 'hinweis',
    ruleIds: ['fl-pruefung'],
    refs: ['DIN 14406'],
  },
  {
    id: 'n-rwa',
    title: 'RWA gemäß Konzept',
    detail: getRule('rwa-soll-ist')?.rule ?? 'RWA Soll/Ist gegen Konzept (DIN 18232).',
    status: 'ok',
    ruleIds: ['rwa-soll-ist', 'rwa-zugang-bedienung'],
    refs: ['DIN 18232'],
  },
]

export function spokenFindings() {
  return MOCK_SPEECH_FINDINGS.filter((f) => f.origin === 'gesprochen')
}

export function kiExtraFindings() {
  return MOCK_SPEECH_FINDINGS.filter((f) => f.origin === 'ki')
}
