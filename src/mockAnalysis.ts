import type { QuantitySnapshot } from './quantityExtract'
import type {
  AnalysisResult,
  AreaData,
  AreaMedia,
  ConceptData,
  DemoScenario,
  Finding,
  VignetteEntry,
  VignetteKind,
} from './types'

const SAMPLE_CONCEPT = `Brandschutzkonzept – Logistikhalle 1

1. Feuerlöscher (DIN EN 3 / ASR A2.2): Alle 20 m Laufweg, frei zugänglich, nicht zugestellt; jährliche Prüfung.
2. Kennzeichnung: Fluchtwege und Löscheinrichtungen nach ASR A1.3 / DIN ISO 7010 einheitlich.
3. Fluchtwege: Mind. 1,20 m breit, dauerhaft freigehalten.
4. Brandschutztüren (DIN 4102 / DIN EN 1634): Selbstschließend, Keile unzulässig; jährliche Funktionsprüfung.
5. RWA (DIN 18232): Rauch- und Wärmeabzug frei, Bedienstellen zugänglich; jährliche Prüfung.
6. Wandhydranten (DIN 14461): Zugänglich, Prüfplakette aktuell, Schlauch und Armatur intakt.
`

export const VIGNETTE_DEFS: { kind: VignetteKind; label: string }[] = [
  { kind: 'feuerloescher', label: 'Feuerlöscher' },
  { kind: 'rwa', label: 'RWA' },
  { kind: 'wandhydrant', label: 'Wandhydrant' },
  { kind: 'brandschutztuer', label: 'Brandschutztür' },
]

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
    objectName: 'Logistikhalle Campus Nord',
    address: 'Industriestraße 14, 40210 Düsseldorf',
    inspector: 'M. Berger',
    conceptText: SAMPLE_CONCEPT,
    sourceLabel: 'Beispielkonzept (Demo)',
  }
}

export function defaultArea(): AreaData {
  return {
    name: 'Halle 1',
    plan: null,
    video: null,
  }
}

export function emptyVignettes(): VignetteEntry[] {
  return VIGNETTE_DEFS.map(({ kind, label }) => ({
    kind,
    label,
    photoName: null,
    previewUrl: null,
    inspectedAt: null,
    dueAt: null,
    overdue: false,
    demoLoaded: false,
  }))
}

function isoDaysFromNow(days: number): string {
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function formatDeDate(iso: string): string {
  const [y, m, day] = iso.split('-')
  return `${day}.${m}.${y}`
}

/** Demo-OCR: aus Dateiname/Größe ein Prüfdatum ableiten */
export function recognizeVignetteDates(
  kind: VignetteKind,
  fileName: string,
  preferOverdue: boolean,
): { inspectedAt: string; dueAt: string; overdue: boolean } {
  const seed = (fileName.length + kind.length) % 7
  let inspectedOffset: number
  let dueOffset: number

  if (preferOverdue) {
    // Überfällig: letzte Prüfung vor 14–20 Monaten, Fälligkeit vorbei
    inspectedOffset = -(400 + seed * 12)
    dueOffset = -(30 + seed * 5)
  } else {
    inspectedOffset = -(60 + seed * 8)
    dueOffset = 180 + seed * 10
  }

  const inspectedAt = isoDaysFromNow(inspectedOffset)
  const dueAt = isoDaysFromNow(dueOffset)
  const overdue = dueAt < isoDaysFromNow(0)
  return { inspectedAt, dueAt, overdue }
}

export function demoVignettes(scenario: DemoScenario): VignetteEntry[] {
  const overdueKinds: VignetteKind[] =
    scenario === 'maengel' ? ['feuerloescher', 'wandhydrant'] : []

  return VIGNETTE_DEFS.map(({ kind, label }) => {
    const preferOverdue = overdueKinds.includes(kind)
    const fileName = `vignette-${kind}-demo.jpg`
    const dates = recognizeVignetteDates(kind, fileName, preferOverdue)
    return {
      kind,
      label,
      photoName: fileName,
      previewUrl: null,
      inspectedAt: dates.inspectedAt,
      dueAt: dates.dueAt,
      overdue: dates.overdue,
      demoLoaded: true,
    }
  })
}

export function demoArea(): AreaData {
  return {
    name: 'Halle 1',
    plan: {
      fileName: 'Halle 1 Plan.pdf',
      sizeLabel: '1,8 MB',
      kind: 'pdf',
    },
    video: {
      fileName: 'Halle 1 Video.mp4',
      sizeLabel: '48,2 MB',
      kind: 'video',
    },
  }
}

export function mediaKindFromFile(file: File): AreaMedia['kind'] {
  if (file.type.startsWith('video/') || /\.(mp4|mov|webm)$/i.test(file.name)) return 'video'
  if (file.type === 'application/pdf' || /\.pdf$/i.test(file.name)) return 'pdf'
  if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(file.name)) return 'image'
  return 'other'
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function buildMockResult(
  concept: ConceptData,
  area: AreaData,
  vignetten: VignetteEntry[],
  scenario: DemoScenario,
  quantities: QuantitySnapshot | null = null,
): AnalysisResult {
  const objectHint = concept.objectName || 'Objekt'
  const hall = area.name.trim() || 'Bereich'
  const now = new Date()
  const analyzedAt = now.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const videoHint = area.video?.fileName ? ` (Quelle: ${area.video.fileName})` : ''
  const planHint = area.plan?.fileName ? `Plan „${area.plan.fileName}“` : 'Gebäudeplan'

  const normsChecked = [
    'ASR A2.2 – Maßnahmen gegen Brände',
    'ASR A1.3 / DIN ISO 7010 – Sicherheitskennzeichnung',
    'DIN EN 3 – Tragbare Feuerlöscher',
    'DIN 18232 – RWA',
    'DIN 14461 – Wandhydranten',
    'DIN EN 1634 – Feuerschutzabschlüsse',
  ]

  if (scenario === 'alles_ok') {
    return {
      status: 'alles_erfuellt',
      scoreLabel: 'Alles erfüllt',
      analyzedAt,
      normsChecked,
      summaryGood: [
        `${hall}: Feuerlöscher frei zugänglich und Prüfplaketten aktuell.`,
        'Kennzeichnung einheitlich nach DIN ISO 7010.',
        'RWA, Wandhydranten und Brandschutztüren ohne Beanstandung.',
        `${planHint} und Video sind verknüpft und deckungsgleich dem Konzept.`,
      ],
      summaryBad: [],
      measures: [],
      findings: [
        {
          id: 'ok1',
          title: 'Feuerlöscher freigehalten',
          severity: 'ok',
          location: `${hall}, Laufweg Nord`,
          detail: `Im Video${videoHint} sind die Löscher frei erreichbar. Entspricht dem Konzept für „${objectHint}“.`,
          source: 'video',
        },
        {
          id: 'ok2',
          title: 'Schilder einheitlich',
          severity: 'ok',
          location: `${hall}, Fluchtweg Ost`,
          detail: 'Keine Mischkennzeichnung erkennbar. ASR A1.3 / ISO 7010 eingehalten.',
          source: 'norm',
        },
        {
          id: 'ok3',
          title: 'Prüfvignetten aktuell',
          severity: 'ok',
          location: hall,
          detail: 'Alle hinterlegten Vignetten liegen innerhalb der Prüffrist.',
          source: 'vignette',
        },
        {
          id: 'ok4',
          title: 'Brandschutztür korrekt',
          severity: 'ok',
          location: `${hall}, Trennung Büro`,
          detail: 'Tür schließt selbsttätig, kein Keil sichtbar.',
          source: 'konzept',
        },
      ],
    }
  }

  const findings: Finding[] = [
    {
      id: 'f1',
      title: 'Feuerlöscher zugestellt',
      severity: 'kritisch',
      location: `${hall}, Flur neben Aufzug`,
      detail: `Im Video${videoHint} ist der Feuerlöscher hinter einem Rollcontainer und Kartons kaum erreichbar. Laut Konzept für „${objectHint}“ müssen Löscheinrichtungen frei zugänglich bleiben.`,
      measure: 'Container und Kartons sofort entfernen; mind. 1 m Freiraum um den Löscher herstellen und vor Ort fotografisch dokumentieren.',
      source: 'video',
    },
    {
      id: 'f2',
      title: 'Schilder gemischt / falsch',
      severity: 'kritisch',
      location: `${hall}, Fluchtweg 1. OG Ost`,
      detail:
        'Am selben Laufweg hängen ein älteres Textschild und ein neues ISO-7010-Piktogramm. Uneinheitliche Kennzeichnung weicht vom Konzept und ASR A1.3 ab.',
      measure: 'Alte Textschilder entfernen und durch einheitliche DIN-ISO-7010-Piktogramme ersetzen; Laufweg neu kennzeichnen.',
      source: 'norm',
    },
    {
      id: 'f3',
      title: 'Notausgang teilweise blockiert',
      severity: 'kritisch',
      location: `${hall}, Notausgang Hofseite`,
      detail: `Vor der Notausgangstür steht Material auf der Aufstellfläche (Abgleich mit ${planHint}). Der freie Fluchtweg ist eingeengt.`,
      measure: 'Aufstellfläche räumen, Markierung prüfen, Fluchtwegbreite ≥ 1,20 m wiederherstellen.',
      source: 'konzept',
    },
  ]

  for (const v of vignetten) {
    if (!v.overdue || !v.dueAt) continue
    findings.push({
      id: `v-${v.kind}`,
      title: `Prüfvignette überfällig: ${v.label}`,
      severity: 'kritisch',
      location: `${hall} · ${v.label}`,
      detail: `Demo-Erkennung aus ${v.photoName ?? 'Foto'}: letzte Prüfung ${v.inspectedAt ? formatDeDate(v.inspectedAt) : 'unbekannt'}, fällig seit ${formatDeDate(v.dueAt)}.`,
      measure: `${v.label} unverzüglich durch zugelassene Fachfirma prüfen lassen und neue Plakette anbringen.`,
      source: 'vignette',
    })
  }

  // Hinweis wenn Vignette fehlt
  for (const v of vignetten) {
    if (v.photoName || v.demoLoaded) continue
    findings.push({
      id: `miss-${v.kind}`,
      title: `Keine Vignette hinterlegt: ${v.label}`,
      severity: 'hinweis',
      location: hall,
      detail: `Für ${v.label} wurde noch kein Foto der Prüfvignette hinterlegt.`,
      measure: `Foto der aktuellen Prüfvignette für ${v.label} nachreichen.`,
      source: 'vignette',
    })
  }

  findings.push({
    id: 'f-ok',
    title: 'Rauchmelder Decke wirkt korrekt',
    severity: 'ok',
    location: `${hall}, EG Mitte`,
    detail: 'Deckenmontage mit ausreichendem Wandabstand erkennbar.',
    source: 'video',
  })

  // Video kann zum Konzept „passen“, ASR A2.2 trotzdem Mangel
  findings.push({
    id: 'f-video-konzept',
    title: 'Video-Lage der Feuerlöscher passt zum Konzeptvorschlag',
    severity: 'ok',
    location: hall,
    detail:
      `Im Video${videoHint} entsprechen die sichtbaren Aufstellorte dem exemplarischen Konzeptvorschlag für „${objectHint}“.`,
    source: 'video',
  })

  const le = quantities?.extinguisherLeTotal
  const est = quantities?.extinguisherEstimateCount
  const walk = quantities?.asrMaxWalkM ?? 20
  findings.push({
    id: 'f-asr-a22',
    title: 'ASR A2.2: Laufwege / Nachinstallation Feuerlöscher',
    severity: 'kritisch',
    location: hall,
    detail:
      `Zusätzlich zum Konzeptabgleich prüft die Demo ASR A2.2 (max. ${walk} m zum nächsten Feuerlöscher). ` +
      (le != null
        ? `Laut Konzept sind ${le} LE gefordert` +
          (est != null ? ` (ca. ${est} Geräte, Heuristik)` : '') +
          '. '
        : '') +
      'Die Erreichbarkeit entlang der Hallenlaufwege ist nicht eingehalten.',
    measure:
      'Laut ASR A2.2 müssen noch Feuerlöscher nachinstalliert werden, sodass von jeder Stelle der nächste Löscher nach höchstens 20 m erreichbar ist.',
    source: 'norm',
  })

  const issues = findings.filter((f) => f.severity !== 'ok')
  const measures = issues.map((f) => f.measure).filter((m): m is string => Boolean(m))

  return {
    status: 'maengel',
    scoreLabel: `${issues.filter((f) => f.severity === 'kritisch').length} kritische Mängel`,
    analyzedAt,
    normsChecked,
    summaryGood: [
      'Rauchmelder an der Decke EG korrekt positioniert.',
      'Brandschutztür zum Treppenhaus schließt im Video selbsttätig.',
      'Video-Aufstellorte der Feuerlöscher passen zum Konzeptvorschlag.',
    ],
    summaryBad: issues.filter((f) => f.severity === 'kritisch').map((f) => f.title),
    measures,
    findings,
  }
}
