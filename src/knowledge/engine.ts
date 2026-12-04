import type { Finding, Severity } from '../types'
import type { CompareRow, QuantitySnapshot } from '../quantityExtract'
import { getMergedRules } from './feed'
import { BRANDSCHUTZ_REGELN, getRule, KNOWLEDGE_META } from './regeln'
import type { KnowledgeRule } from './types'

export type EvidenceLabel = 'dokumenttext' | 'ocr' | 'regelwissen' | 'heuristik' | 'video'

export type ExpertFinding = Finding & {
  evidence: EvidenceLabel
  normRefs: string[]
  ruleId?: string
}

function enrich(
  base: Omit<ExpertFinding, 'normRefs' | 'evidence'> & {
    evidence: EvidenceLabel
    ruleId?: string
    normRefs?: string[]
  },
): ExpertFinding {
  const rule = base.ruleId ? getRule(base.ruleId) : undefined
  return {
    ...base,
    evidence: base.evidence,
    ruleId: base.ruleId,
    normRefs: base.normRefs ?? rule?.refs ?? [],
    measure: base.measure ?? rule?.typicalMeasure,
    source: base.source ?? (base.evidence === 'video' ? 'video' : 'norm'),
  }
}

/** Begehungsstil: Wissensregeln als Hinweise anreichern (ohne Fake-Gesetze). */
export function knowledgeCatalogSummary(): string[] {
  const rules = getMergedRules()
  const byTopic = new Map<string, number>()
  for (const r of rules) {
    byTopic.set(r.topic, (byTopic.get(r.topic) ?? 0) + 1)
  }
  return [
    KNOWLEDGE_META.disclaimer,
    `Wissensbasis v${KNOWLEDGE_META.version}: ${rules.length} Regeln (` +
      `lokal ${BRANDSCHUTZ_REGELN.length}` +
      '; ' +
      [...byTopic.entries()].map(([k, n]) => `${k}:${n}`).join(', ') +
      ').',
  ]
}

export function normsFromKnowledge(): string[] {
  const set = new Set<string>()
  for (const r of getMergedRules()) {
    for (const ref of r.refs) set.add(ref)
  }
  return [...set]
}

/** RWA Soll/Ist mit Regelwissen verknüpfen */
export function findingRwaGap(
  hall: string,
  soll: number,
  ist: number,
  detailExtra: string,
): ExpertFinding {
  return enrich({
    id: 'cmp-rwa',
    title: `RWA: Konzept ${soll} · Ist ${ist}`,
    severity: 'kritisch',
    location: hall,
    detail: `${detailExtra} ${getRule('rwa-soll-ist')?.rule ?? ''} ${getRule('rwa-zuluft-tor')?.rule ?? ''}`,
    measure: getRule('rwa-soll-ist')?.typicalMeasure,
    evidence: 'ocr',
    ruleId: 'rwa-soll-ist',
    source: 'konzept',
  })
}

export function findingToreHinweis(hall: string, detail: string): ExpertFinding {
  return enrich({
    id: 'cmp-zuluft',
    title: 'Außentore = Zuluft für RWA (raucharme Schicht)',
    severity: 'hinweis',
    location: hall,
    detail: `${detail} ${getRule('rwa-zuluft-tor')?.rule ?? ''}`,
    measure: getRule('rwa-zuluft-tor')?.typicalMeasure,
    evidence: 'regelwissen',
    ruleId: 'rwa-zuluft-tor',
    source: 'norm',
  })
}

export function findingBrandschutztuer(
  hall: string,
  detail: string,
  severity: Severity = 'hinweis',
): ExpertFinding {
  return enrich({
    id: 'cmp-brandschutztuer',
    title: 'Brandschutztüren / Feuerschutzabschlüsse',
    severity,
    location: hall,
    detail: `${detail} ${getRule('bst-selbstschliessend')?.rule ?? ''}`,
    measure: getRule('bst-selbstschliessend')?.typicalMeasure,
    evidence: 'regelwissen',
    ruleId: 'bst-selbstschliessend',
    source: 'norm',
  })
}

export function findingFeuerloescherBedarf(
  hall: string,
  detail: string,
): ExpertFinding {
  return enrich({
    id: 'cmp-feuerloescher-konzept',
    title: 'Feuerlöscher-Bedarf laut Konzept',
    severity: 'ok',
    location: hall,
    detail: `${detail} ${getRule('fl-le-bedarf')?.rule ?? ''}`,
    evidence: 'ocr',
    ruleId: 'fl-le-bedarf',
    source: 'konzept',
  })
}

/** Abweichung/Lücke aus Gegenüberstellung Konzept · Pläne · Abnahme */
export function findingFromCompareRow(hall: string, row: CompareRow): ExpertFinding | null {
  if (row.status !== 'abweichung' && row.status !== 'fehlt') return null
  const sources = `Quellen: Konzept — ${row.konzeptSource}; Pläne — ${row.planSource}; Abnahme — ${row.abnahmeSource}.`
  const table = `Gegenüberstellung: Konzept „${row.konzept}“ · Pläne „${row.plan}“ · Abnahme „${row.abnahme}“.`
  const severity: Severity =
    row.id === 'cmp-rwa' || row.id === 'cmp-rwa-gruppen' || row.id === 'cmp-fl'
      ? 'kritisch'
      : 'hinweis'
  const ruleId =
    row.id === 'cmp-rwa'
      ? 'rwa-soll-ist'
      : row.id === 'cmp-rwa-gruppen'
        ? 'rwa-gruppenplan'
        : row.id === 'cmp-zuluft'
          ? 'rwa-zuluft-tor'
          : row.id === 'cmp-fl'
            ? 'fl-le-bedarf'
            : row.id === 'cmp-bst'
              ? 'bst-selbstschliessend'
              : 'beg-konzept-abgleich'
  return enrich({
    id: `doc-gap-${row.id}`,
    title:
      row.status === 'abweichung'
        ? `Abweichung: ${row.label}`
        : `Lücke im Dokumentenabgleich: ${row.label}`,
    severity,
    location: hall,
    detail: `${row.gapNote ?? ''} ${table} ${sources}`,
    evidence: 'dokumenttext',
    ruleId,
    source: 'konzept',
  })
}

export function findingAsrNachVideo(
  hall: string,
  visible: number,
  needHalle: number | null,
  walk: number,
  videoName: string,
): ExpertFinding {
  return enrich({
    id: 'asr-a22-nach-video',
    title: 'ASR A2.2: Laufwege / Erreichbarkeit',
    severity: 'kritisch',
    location: hall,
    detail:
      `Video „${videoName}“: ${visible} Feuerlöscher sichtbar` +
      (needHalle != null ? ` (Konzeptbedarf Halle ca. ${needHalle})` : '') +
      `. ${getRule('fl-laufweg-20m')?.rule ?? ''} Max. Laufweg-Orientierung: ${walk} m.`,
    measure: getRule('fl-laufweg-20m')?.typicalMeasure,
    evidence: 'regelwissen',
    ruleId: 'fl-laufweg-20m',
    source: 'norm',
  })
}

export function findingVideoPasst(hall: string, videoName: string): ExpertFinding {
  return enrich({
    id: 'video-konzept-lage',
    title: 'Video: Aufstellorte passen zum Konzeptvorschlag',
    severity: 'ok',
    location: hall,
    detail: `Im Video (${videoName}) entsprechen die sichtbaren Aufstellorte dem exemplarischen Konzeptvorschlag.`,
    evidence: 'video',
    source: 'video',
  })
}

export function findingZugangFrei(hall: string, detail: string): ExpertFinding {
  return enrich({
    id: 'fl-zugang',
    title: 'Feuerlöscher zugestellt / nicht greifbar',
    severity: 'kritisch',
    location: hall,
    detail,
    evidence: 'video',
    ruleId: 'fl-zugang-frei',
    source: 'video',
  })
}

export function findingSchilderGemischt(hall: string, detail: string): ExpertFinding {
  return enrich({
    id: 'kz-gemischt',
    title: 'Schilder gemischt / uneinheitlich',
    severity: 'kritisch',
    location: hall,
    detail,
    evidence: 'video',
    ruleId: 'kz-einheitlich',
    source: 'norm',
  })
}

export function findingFluchtBlockiert(hall: string, detail: string): ExpertFinding {
  return enrich({
    id: 'fw-blockiert',
    title: 'Fluchtweg / Notausgang beeinträchtigt',
    severity: 'kritisch',
    location: hall,
    detail,
    evidence: 'video',
    ruleId: 'fw-freihaltung',
    source: 'norm',
  })
}

export function findingMetaQuellen(): ExpertFinding {
  return enrich({
    id: 'meta-quellen',
    title: 'Quellenkennzeichnung',
    severity: 'ok',
    detail: KNOWLEDGE_META.disclaimer,
    evidence: 'regelwissen',
    ruleId: 'beg-evidenz',
    source: 'norm',
  })
}

/** Checklisten-Hinweise anhängen, die zur aktuellen Lage passen */
export function checklistHints(
  quantities: QuantitySnapshot | null,
  hasVideo: boolean,
): ExpertFinding[] {
  const out: ExpertFinding[] = []
  out.push(
    enrich({
      id: 'hint-begehung',
      title: getRule('beg-systematik')!.title,
      severity: 'hinweis',
      detail: getRule('beg-systematik')!.rule,
      evidence: 'regelwissen',
      ruleId: 'beg-systematik',
    }),
  )
  if (quantities) {
    out.push(
      enrich({
        id: 'hint-soll-ist',
        title: getRule('beg-konzept-abgleich')!.title,
        severity: 'hinweis',
        detail: getRule('beg-konzept-abgleich')!.rule,
        evidence: 'regelwissen',
        ruleId: 'beg-konzept-abgleich',
      }),
    )
  }
  if (hasVideo) {
    out.push(
      enrich({
        id: 'hint-plakette',
        title: getRule('fl-pruefung')!.title,
        severity: 'hinweis',
        detail: getRule('fl-pruefung')!.rule,
        evidence: 'regelwissen',
        ruleId: 'fl-pruefung',
      }),
    )
  }
  return out
}

export function toAnalysisFindings(list: ExpertFinding[]): Finding[] {
  // detail unverändert — Bezug/Evidenz liegen in normRefs/evidence (UI zeigt Badges)
  return list.map(({ evidence, normRefs, ruleId, ...f }) => ({
    ...f,
    evidence,
    normRefs,
    detail: ruleId && !f.detail.includes(ruleId) ? `${f.detail} (Regel ${ruleId})` : f.detail,
  }))
}

export function listKnowledgeForUi(): {
  meta: typeof KNOWLEDGE_META
  rules: KnowledgeRule[]
} {
  return { meta: KNOWLEDGE_META, rules: getMergedRules() }
}
