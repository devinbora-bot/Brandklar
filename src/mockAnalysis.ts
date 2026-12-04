import type { AnalysisResult, ConceptData, VideoMeta } from './types'

const SAMPLE_CONCEPT = `Brandschutzkonzept – Bürogebäude Nordflügel

1. Feuerlöscher (EN 3): Alle 20 m Laufweg, frei zugänglich, nicht zugestellt.
2. Kennzeichnung: Fluchtwege und Löscheinrichtungen nach ASR A1.3 / DIN ISO 7010 einheitlich.
3. Fluchtwege: Mind. 1,20 m breit, dauerhaft freigehalten.
4. Brandschutztüren: Selbstschließend, Keile unzulässig.
5. Rauchmelder: Deckenmontage, mind. 50 cm Abstand zu Wänden.
`

export function defaultConcept(): ConceptData {
  return {
    objectName: '',
    address: '',
    inspector: '',
    conceptText: '',
    sourceLabel: '',
  }
}

export function sampleConceptFill(): ConceptData {
  return {
    objectName: 'Bürogebäude Nordflügel',
    address: 'Industriestraße 14, 40210 Düsseldorf',
    inspector: 'M. Berger',
    conceptText: SAMPLE_CONCEPT,
    sourceLabel: 'Beispielkonzept (Demo)',
  }
}

export function buildMockResult(concept: ConceptData, video: VideoMeta): AnalysisResult {
  const objectHint = concept.objectName || 'Objekt'
  const now = new Date()
  const analyzedAt = now.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const videoHint = video.fileName ? ` (Quelle: ${video.fileName})` : ''

  return {
    scoreLabel: '3 Auffälligkeiten',
    analyzedAt,
    summaryGood: [
      'Fluchtwegschilder im Erdgeschoss sind einheitlich und gut sichtbar.',
      'Brandschutztür zum Treppenhaus schließt selbsttätig – kein Keil erkennbar.',
      'Rauchmelder an der Decke EG korrekt positioniert.',
    ],
    summaryBad: [
      'Ein Feuerlöscher ist zugestellt und nicht sofort greifbar.',
      'Mischkennzeichnung an einem Fluchtweg (alte und neue Symbolik).',
      'Aufstellfläche vor einer Notausgangstür teilweise blockiert.',
    ],
    findings: [
      {
        id: 'f1',
        title: 'Feuerlöscher zugestellt',
        severity: 'kritisch',
        location: 'Flur EG, neben Aufzug',
        detail:
          `Im Video${videoHint} ist der Feuerlöscher hinter einem Rollcontainer und Kartons kaum erreichbar. Laut Konzept für „${objectHint}“ müssen Löscheinrichtungen frei zugänglich bleiben (ca. 1 m Freiraum).`,
      },
      {
        id: 'f2',
        title: 'Schilder gemischt / falsch',
        severity: 'kritisch',
        location: 'Fluchtweg 1. OG Ost',
        detail:
          'Am selben Laufweg hängen ein älteres Textschild und ein neues ISO-7010-Piktogramm. Uneinheitliche Kennzeichnung verwirrt im Ernstfall und weicht vom hinterlegten Konzept ab.',
      },
      {
        id: 'f3',
        title: 'Notausgang teilweise blockiert',
        severity: 'kritisch',
        location: 'Notausgang Hofseite',
        detail:
          'Vor der Notausgangstür steht kurzzeitig Material auf der Aufstellfläche. Der freie Fluchtweg ist dadurch eingeengt.',
      },
      {
        id: 'f4',
        title: 'Prüfplakette schwer lesbar',
        severity: 'hinweis',
        location: 'Feuerlöscher Teeküche',
        detail:
          'Die Prüfplakette ist verschmutzt; das Ablaufdatum lässt sich im Video nicht sicher ablesen. Vor Ort manuell nachprüfen.',
      },
      {
        id: 'f5',
        title: 'Fluchtwegbreite EG wirkt eingehalten',
        severity: 'ok',
        location: 'Hauptflur EG',
        detail:
          'Der gefilmte Flurabschnitt wirkt ausreichend breit und freigehalten. Kein Verstoß zum Konzept erkennbar.',
      },
      {
        id: 'f6',
        title: 'Brandschutztür korrekt',
        severity: 'ok',
        location: 'Treppenhaus EG',
        detail:
          'Tür schließt selbsttätig, kein Keil oder Verklemmen sichtbar. Entspricht den hinterlegten Vorgaben.',
      },
    ],
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function simulateDuration(fileName: string): string {
  const seed = fileName.length % 5
  const mins = 1 + seed
  const secs = (fileName.charCodeAt(0) % 50) + 10
  return `ca. ${mins}:${String(secs).padStart(2, '0')} Min.`
}
