/** Brandschutz-Regelwissen — keine Gesetzestexte, nur praxisnahe Kurzregeln. */

export type KnowledgeKind = 'regelwissen' | 'checkliste' | 'hinweis'

export type KnowledgeTopic =
  | 'feuerloescher'
  | 'kennzeichnung'
  | 'fluchtweg'
  | 'rwa'
  | 'brandschutztuer'
  | 'zugang'
  | 'begehung'
  | 'allgemein'

export type KnowledgeRule = {
  id: string
  topic: KnowledgeTopic
  kind: KnowledgeKind
  /** Kurztitel für UI */
  title: string
  /** Praxisregel in eigenen Worten — kein amtlicher Gesetzestext */
  rule: string
  /** Orientierende Norm-/Regelbezüge (Kurzname, keine Zitate) */
  refs: string[]
  /** Typische Maßnahme bei Verstoß */
  typicalMeasure: string
  /** Stichworte für Matching gegen Konzept/Video-Findings */
  tags: string[]
}

export type KnowledgeBundleMeta = {
  version: string
  language: 'de'
  disclaimer: string
}
