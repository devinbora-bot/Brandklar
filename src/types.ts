export type Severity = 'kritisch' | 'hinweis' | 'ok'

export type Finding = {
  id: string
  title: string
  severity: Severity
  detail: string
  location?: string
  /** Konkrete Maßnahme bei Mängeln */
  measure?: string
  source?: 'video' | 'konzept' | 'norm' | 'vignette'
  /** dokumenttext | ocr | regelwissen | heuristik | video */
  evidence?: string
  /** Orientierende Bezüge, keine Gesetzeszitate */
  normRefs?: string[]
}

export type ConceptData = {
  objectName: string
  address: string
  inspector: string
  conceptText: string
  sourceLabel: string
}

export type AreaMedia = {
  fileName: string
  sizeLabel: string
  kind: 'image' | 'pdf' | 'video' | 'other'
  previewUrl?: string
}

export type VideoKind = 'none' | 'placeholder' | 'upload' | 'demo'

export type AreaData = {
  name: string
  plan: AreaMedia | null
  video: AreaMedia | null
  /** Wie das Video zustande kam — ASR nur bei upload/demo */
  videoKind?: VideoKind
  /** Zusätzlicher OG-Plan o. Ä. */
  planSecondary?: AreaMedia | null
  abnahmeLabel?: string | null
}

export type VignetteKind = 'feuerloescher' | 'rwa' | 'wandhydrant' | 'brandschutztuer'

export type VignetteEntry = {
  kind: VignetteKind
  label: string
  photoName: string | null
  previewUrl: string | null
  /** ISO yyyy-mm-dd aus Demo-Erkennung */
  inspectedAt: string | null
  /** ISO yyyy-mm-dd Ablauf / nächste Prüfung */
  dueAt: string | null
  overdue: boolean
  demoLoaded: boolean
}

export type ReportStatus = 'alles_erfuellt' | 'maengel'

export type AnalysisResult = {
  status: ReportStatus
  findings: Finding[]
  summaryGood: string[]
  summaryBad: string[]
  measures: string[]
  scoreLabel: string
  analyzedAt: string
  normsChecked: string[]
}

export type DemoScenario = 'maengel' | 'alles_ok'

export type FolderSession = {
  label: string
  desktopPath: string
  fileNames: string[]
  source: 'desktop-bundle' | 'verzeichnis'
}
