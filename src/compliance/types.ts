/**
 * Soll/Ist-Compliance — Flutter-Äquivalent zu AnalysisResult
 * (nicht verwechseln mit types.AnalysisResult für den Mängelbericht).
 */

export type SiteComplianceResult = {
  propertyId: string
  propertyName: string
  /** Soll Feuerlöscher */
  requiredExtinguishers: number
  /** Ist Feuerlöscher */
  detectedExtinguishers: number
  missingElements: string[]
  /** Empfohlene Zuluft-/Rauchableitungsfläche in m² */
  recommendedVentilationArea: number
  /** Abgeleitet: Sicherheitsstatus */
  securityStatus: 'konform' | 'teilweise' | 'kritisch'
  securityStatusLabel: string
  analyzedAt: string
}

export type OpenMeasure = {
  id: string
  title: string
  location: string
  deadlineLabel: string
  overdue: boolean
  source: 'compliance' | 'protokoll'
}
