export type Severity = 'kritisch' | 'hinweis' | 'ok'

export type Finding = {
  id: string
  title: string
  severity: Severity
  detail: string
  location?: string
}

export type ConceptData = {
  objectName: string
  address: string
  inspector: string
  conceptText: string
  sourceLabel: string
}

export type VideoMeta = {
  fileName: string
  sizeLabel: string
  durationHint: string
}

export type AnalysisResult = {
  findings: Finding[]
  summaryGood: string[]
  summaryBad: string[]
  scoreLabel: string
  analyzedAt: string
}

export type InspectionDraft = {
  concept: ConceptData
  video: VideoMeta | null
  result: AnalysisResult | null
}
