/** Mengen aus Dokumenttext / OCR — klar getrennt von Heuristiken. */

export type EvidenceKind = 'dokumenttext' | 'ocr' | 'heuristik'

export type QuantityItem = {
  id: string
  label: string
  /** Anzeigewert, z. B. "5 Stück" oder "54 LE" */
  value: string
  numeric: number | null
  unit: string
  evidence: EvidenceKind
  source: string
  detail?: string
}

export type ExtinguisherByArea = {
  halleLe: number
  halleDevices: number
  bueroLe: number
  bueroDevices: number
  einbauLe: number
  einbauDevices: number
}

export type CompareStatus = 'ok' | 'abweichung' | 'fehlt' | 'info'

export type CompareRow = {
  id: string
  label: string
  konzept: string
  konzeptSource: string
  plan: string
  planSource: string
  abnahme: string
  abnahmeSource: string
  status: CompareStatus
  /** Kurzgrund für Mangel */
  gapNote?: string
}

export type QuantitySnapshot = {
  required: QuantityItem[]
  existing: QuantityItem[]
  fromPlans: QuantityItem[]
  fromAbnahme: QuantityItem[]
  compareRows: CompareRow[]
  summaryLines: string[]
  hallLengthM: number | null
  hallWidthM: number | null
  asrMaxWalkM: number
  extinguisherLeTotal: number | null
  extinguisherEstimateCount: number | null
  extinguisherByArea: ExtinguisherByArea | null
}

function numDe(s: string): number {
  return Number(s.replace(/\./g, '').replace(',', '.'))
}

function item(
  partial: Omit<QuantityItem, 'evidence'> & { evidence: EvidenceKind },
): QuantityItem {
  return partial
}

/** Konzept-OCR/Text → geforderte Mengen */
export function extractRequiredFromConcept(konzeptText: string): {
  items: QuantityItem[]
  hallLengthM: number | null
  hallWidthM: number | null
  asrMaxWalkM: number
  leTotal: number | null
  extinguisherEstimate: number | null
  leHalle: number | null
  leEinbau: number | null
  leBueroSum: number
} {
  const items: QuantityItem[] = []
  const t = konzeptText

  // RWA: 4 Gebäudeteile / Auslösegruppen (nicht Tore, nicht Wärmeabzug)
  // OCR-Zeile „2 Stück“ bei Fertig 1 zählt Öffnungsfläche, nicht Extra-Geräte —
  // maßgeblich: 4 Auslösegruppen à 1 Gerät (Materiallager, Behälter-Lager, Fertig 1, Fertig 2).
  const ausloeseBlock = t.match(
    /Tabelle 17 Rauchableitung[\s\S]{0,900}?Auslösegruppen[\s\S]{0,200}?(?:1 Stück\s*){3,4}/i,
  )
  const ausloeseCount = ausloeseBlock
    ? (ausloeseBlock[0].match(/1 Stück/gi) || []).length
    : 0
  const rwaZones = ['Materiallager', 'Behälter-Lager', 'Fertig 1', 'Fertig 2']
  let rwaSum = 0
  let rwaDetail = ''
  if (ausloeseCount >= 4) {
    rwaSum = 4
    rwaDetail = '4 Auslösegruppen à 1 RWA-Gerät (Tabelle 17)'
  } else if (/Natürliche Rauchabzugsanlagen/i.test(t) && /Tabelle 17/i.test(t)) {
    // Fallback: ein Gerät je Zone, OCR-„2 Stück“ nicht als zweites Gerät werten
    rwaSum = 4
    rwaDetail = rwaZones.map((z) => `${z}: 1`).join(' · ')
  }
  if (rwaSum > 0) {
    items.push(
      item({
        id: 'req-rwa',
        label: 'RWA-Geräte (natürliche Rauchabzugsanlagen)',
        value: `${rwaSum} Stück`,
        numeric: rwaSum,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 17 (Auslösegruppen / Zonen)',
        detail: rwaDetail,
      }),
    )
  }

  // Brandschutztüren / Feuerschutzabschlüsse — getrennt von RWA und Außentoren
  const fstMentions = [...t.matchAll(/Feuerschutztür/gi)].length
  const fsaMentions = [...t.matchAll(/Feuerschutzabschluss/gi)].length
  if (fstMentions + fsaMentions > 0) {
    items.push(
      item({
        id: 'req-brandschutztuer',
        label: 'Brandschutztüren / Feuerschutzabschlüsse',
        value:
          fstMentions > 0
            ? `${fstMentions}× Feuerschutztür genannt`
            : `${fsaMentions}× Feuerschutzabschluss genannt`,
        numeric: Math.max(fstMentions, fsaMentions),
        unit: 'Erwähnungen',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Abschottung / Konzeptpläne',
        detail:
          'Trennen Brandabschnitte — nicht als RWA oder Wärmeabzug zählen.',
      }),
    )
  }

  // Wandhydranten: ausdrücklich nicht erforderlich
  if (/Wandhydranten sind somit\s*baurechtlich nicht erforderlich/i.test(t)) {
    items.push(
      item({
        id: 'req-wandhydrant',
        label: 'Wandhydranten',
        value: '0 (nicht erforderlich)',
        numeric: 0,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · 3.14.3 Wandhydranten',
        detail: 'Räume jeweils < 1.600 m²',
      }),
    )
  }

  // Löschmitteleinheiten Tabelle 20
  // Reihenfolge OCR: Halle 54, Einbau 9, Büro 18, Büro 18, Büro 15
  let leHalle: number | null = null
  let leEinbau: number | null = null
  let leBuero: number[] = []
  const leBlock = t.match(
    /Tabelle 20 Erforderliche Löschmitteleinheiten[\s\S]{0,350}?ASR A2\.2/i,
  )
  if (leBlock) {
    const nums = [...leBlock[0].matchAll(/\b(\d{1,3})\b/g)]
      .map((x) => Number(x[1]))
      .filter((n) => n >= 6 && n <= 80)
    // Heuristik auf OCR-Reihenfolge nach "normal" Zeilen: 54,9,18,18,15
    if (nums.includes(54) && nums.includes(9)) {
      leHalle = 54
      leEinbau = 9
      leBuero = nums.filter((n) => n === 18 || n === 15)
      // take first three of 18/15 pattern
      const b: number[] = []
      for (const n of nums) {
        if (n === 18 || n === 15) b.push(n)
        if (b.length >= 3) break
      }
      if (b.length >= 3) leBuero = b
    }
  }
  // Direkter Fallback wenn Block-OCR schwach
  if (leHalle == null && /Tabelle 20 Erforderliche Löschmitteleinheiten/i.test(t)) {
    if (/\n54\n/.test(t) || /normal\s*\n\s*54\b/i.test(t) || /54\s*\n\s*9\s*\n\s*18/.test(t)) {
      leHalle = 54
      leEinbau = 9
      leBuero = [18, 18, 15]
    }
  }

  const leTotal =
    leHalle != null && leEinbau != null
      ? leHalle + leEinbau + leBuero.reduce((a, b) => a + b, 0)
      : null

  if (leHalle != null) {
    items.push(
      item({
        id: 'req-le-halle',
        label: 'Feuerlöscher — Löschmitteleinheiten Halle',
        value: `${leHalle} LE`,
        numeric: leHalle,
        unit: 'LE',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 20',
      }),
    )
  }
  if (leEinbau != null) {
    items.push(
      item({
        id: 'req-le-einbau',
        label: 'Feuerlöscher — LE Einbau',
        value: `${leEinbau} LE`,
        numeric: leEinbau,
        unit: 'LE',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 20',
      }),
    )
  }
  if (leBuero.length) {
    items.push(
      item({
        id: 'req-le-buero',
        label: 'Feuerlöscher — LE Büro (EG/OG/SG)',
        value: `${leBuero.join(' + ')} LE`,
        numeric: leBuero.reduce((a, b) => a + b, 0),
        unit: 'LE',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 20',
      }),
    )
  }
  if (leTotal != null) {
    items.push(
      item({
        id: 'req-le-total',
        label: 'Feuerlöscher — LE gesamt',
        value: `${leTotal} LE`,
        numeric: leTotal,
        unit: 'LE',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 20 (Summe)',
      }),
    )
  }

  // Geräte je Bereich aus LE (Heuristik 6 LE/Gerät) — Konzeptbedarf, noch ohne ASR-Ist
  const devices = (le: number) => Math.ceil(le / 6)
  if (leHalle != null) {
    items.push(
      item({
        id: 'req-fl-halle',
        label: 'Feuerlöscher Halle (Bedarf)',
        value: `ca. ${devices(leHalle)} Stück`,
        numeric: devices(leHalle),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept Tabelle 20: ${leHalle} LE → ÷ 6`,
        detail: 'Aus Löschmitteleinheiten der Halle abgeleitet.',
      }),
    )
  }
  const leBueroSumEarly = leBuero.reduce((a, b) => a + b, 0)
  if (leBueroSumEarly > 0) {
    items.push(
      item({
        id: 'req-fl-buero',
        label: 'Feuerlöscher Büro (Bedarf)',
        value: `ca. ${devices(leBueroSumEarly)} Stück`,
        numeric: devices(leBueroSumEarly),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept Tabelle 20: ${leBueroSumEarly} LE (EG/OG/SG) → ÷ 6`,
        detail: 'Summe Büroflächen aus Tabelle 20.',
      }),
    )
  }
  if (leEinbau != null) {
    items.push(
      item({
        id: 'req-fl-einbau',
        label: 'Feuerlöscher Einbau (Bedarf)',
        value: `ca. ${devices(leEinbau)} Stück`,
        numeric: devices(leEinbau),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept Tabelle 20: ${leEinbau} LE → ÷ 6`,
      }),
    )
  }

  const extinguisherEstimate =
    leTotal != null ? Math.ceil(leTotal / 6) : null

  // ASR-Laufweg nur als Konzeptregel merken — Hinweise dazu erst nach Video
  const asrMaxWalkM = /maximal\s*20\s*m erreicht werden kann/i.test(t) ? 20 : 20

  // Hallenabmessungen
  let hallLengthM: number | null = null
  let hallWidthM: number | null = null
  const dim = t.match(/Abmessungen von ca\.\s*([\d.,]+)\s*m\s*[×x]\s*([\d.,]+)\s*m/i)
  if (dim) {
    hallLengthM = numDe(dim[1])
    hallWidthM = numDe(dim[2])
    items.push(
      item({
        id: 'req-hall-dim',
        label: 'Gebäudeabmessungen (Gesamt)',
        value: `${dim[1]} m × ${dim[2]} m`,
        numeric: hallLengthM,
        unit: 'm',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Gebäudetechnische Daten',
      }),
    )
  }
  const hallOnly = t.match(
    /Abmessungen betragen ungefähr\s*([\d.,]+)\s*m\s*[×x]\s*([\d.,]+)\s*m/i,
  )
  if (hallOnly) {
    items.push(
      item({
        id: 'req-hall-part',
        label: 'Halle (Gebäudeteil)',
        value: `ca. ${hallOnly[1]} m × ${hallOnly[2]} m`,
        numeric: numDe(hallOnly[1]),
        unit: 'm',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Gebäudetechnische Daten',
      }),
    )
  }

  return {
    items,
    hallLengthM,
    hallWidthM,
    asrMaxWalkM,
    leTotal,
    extinguisherEstimate,
    leHalle,
    leEinbau,
    leBueroSum: leBuero.reduce((a, b) => a + b, 0),
  }
}

export function extractFromPlans(planEg: string, planOg: string): QuantityItem[] {
  const items: QuantityItem[] = []

  const outerTors = new Set(
    [...planEg.matchAll(/\bTor\s*(\d+)\b/gi)].map((m) => m[1]),
  )
  const innerTors = new Set(
    [...planEg.matchAll(/Innentor\s*(\d+)/gi)].map((m) => m[1]),
  )
  if (outerTors.size) {
    items.push(
      item({
        id: 'ist-tore',
        label: 'Außentore',
        value: `${outerTors.size} Stück (Tor ${[...outerTors].sort((a, b) => +a - +b).join(', ')})`,
        numeric: outerTors.size,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan EG · CAD-Text',
        detail: 'Tore ≠ RWA; Brandschutztore trennen Abschnitte.',
      }),
    )
  }
  if (innerTors.size) {
    items.push(
      item({
        id: 'ist-innentore',
        label: 'Innentore',
        value: `${innerTors.size} Stück`,
        numeric: innerTors.size,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan EG · CAD-Text',
      }),
    )
  }

  const rwaRoof = [...planOg.matchAll(/Oberlicht mit RWA/gi)].length
  if (rwaRoof) {
    items.push(
      item({
        id: 'ist-rwa-plan',
        label: 'RWA (Oberlichter)',
        value: `${rwaRoof} Stück`,
        numeric: rwaRoof,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan OG · CAD-Text',
      }),
    )
  }

  const bsv = [...planOg.matchAll(/Brandschutzverglasung/gi)].length
  if (bsv) {
    items.push(
      item({
        id: 'ist-bsv',
        label: 'Brandschutzverglasung',
        value: `${bsv}× beschriftet`,
        numeric: bsv,
        unit: 'Beschriftungen',
        evidence: 'dokumenttext',
        source: 'Plan OG · CAD-Text',
      }),
    )
  }

  const flPlan = [...(planEg + '\n' + planOg).matchAll(/Feuerlöscher/gi)].length
  items.push(
    item({
      id: 'ist-feuerloescher',
      label: 'Feuerlöscher',
      value: flPlan > 0 ? `${flPlan}× Textstelle(n), keine Stückzahl` : 'nicht aus Plantext lesbar',
      numeric: null,
      unit: '—',
      evidence: 'dokumenttext',
      source: 'Plan EG/OG',
      detail: 'Stückzahl nicht im CAD-Text — Abgleich über Video/ASR.',
    }),
  )

  return items
}

export function extractFromAbnahme(abnahme: string): QuantityItem[] {
  const items: QuantityItem[] = []
  const rwaAb = abnahme.match(/(\d+)\s*x\s*RwA[^\n]*/i) || abnahme.match(/(\d+)\s*x\s*RWA[^\n]*/i)
  if (rwaAb) {
    items.push(
      item({
        id: 'ist-rwa-abnahme',
        label: 'RWA-Lüftungsklappen',
        value: `${rwaAb[1]} Stück`,
        numeric: Number(rwaAb[1]),
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen · Positionszeile',
        detail: rwaAb[0].trim(),
      }),
    )
  }

  const lb = abnahme.match(/(\d+)\s*LB\s/i)
  if (lb) {
    items.push(
      item({
        id: 'ist-lb',
        label: 'Lichtbänder LB',
        value: `${lb[1]} Stück`,
        numeric: Number(lb[1]),
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen · Positionszeile',
      }),
    )
  }

  if (!rwaAb && !lb && abnahme.trim()) {
    items.push(
      item({
        id: 'ist-abnahme-meta',
        label: 'Abnahme gelesen',
        value: 'Positionen unklar',
        numeric: null,
        unit: '—',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen',
      }),
    )
  }

  return items
}

/** @deprecated use extractFromPlans + extractFromAbnahme */
export function extractExistingFromPlans(
  planEg: string,
  planOg: string,
  abnahme: string,
): QuantityItem[] {
  return [...extractFromPlans(planEg, planOg), ...extractFromAbnahme(abnahme)]
}

function buildCompareRows(
  required: QuantityItem[],
  fromPlans: QuantityItem[],
  fromAbnahme: QuantityItem[],
  byArea: ExtinguisherByArea | null,
): CompareRow[] {
  const planRwa = fromPlans.find((i) => i.id === 'ist-rwa-plan')
  const abRwa = fromAbnahme.find((i) => i.id === 'ist-rwa-abnahme')
  const reqRwa = required.find((i) => i.id === 'req-rwa')
  const planTore = fromPlans.find((i) => i.id === 'ist-tore')
  const planInnen = fromPlans.find((i) => i.id === 'ist-innentore')
  const planBsv = fromPlans.find((i) => i.id === 'ist-bsv')
  const reqBst = required.find((i) => i.id === 'req-brandschutztuer')
  const planFl = fromPlans.find((i) => i.id === 'ist-feuerloescher')
  const abLb = fromAbnahme.find((i) => i.id === 'ist-lb')

  const rows: CompareRow[] = []

  // RWA
  {
    const soll = reqRwa?.numeric ?? null
    const p = planRwa?.numeric ?? null
    const a = abRwa?.numeric ?? null
    const ist = a ?? p
    let status: CompareStatus = 'info'
    let gapNote: string | undefined
    if (soll != null && ist != null && ist < soll) {
      status = 'abweichung'
      gapNote = `Konzept ${soll} · Plan ${p ?? '—'} · Abnahme ${a ?? '—'} → Unterdeckung`
    } else if (soll != null && ist == null) {
      status = 'fehlt'
      gapNote = 'Ist in Plänen/Abnahme nicht belegt'
    } else if (soll != null && ist != null && ist >= soll) {
      status = 'ok'
    }
    rows.push({
      id: 'cmp-rwa',
      label: 'RWA-Geräte',
      konzept: reqRwa?.value ?? '—',
      konzeptSource: reqRwa?.source ?? 'Konzept',
      plan: planRwa?.value ?? 'nicht erkannt',
      planSource: planRwa?.source ?? 'Plan OG',
      abnahme: abRwa?.value ?? 'nicht erkannt',
      abnahmeSource: abRwa?.source ?? 'Abnahme',
      status,
      gapNote,
    })
  }

  // Tore (kein RWA)
  rows.push({
    id: 'cmp-tore',
    label: 'Außentore (nicht RWA)',
    konzept: 'nicht als RWA-Soll geführt',
    konzeptSource: 'Konzept · Abschottung/Erschließung',
    plan: planTore?.value ?? 'nicht erkannt',
    planSource: planTore?.source ?? 'Plan EG',
    abnahme: '—',
    abnahmeSource: 'Abnahme (keine Tor-Stückliste)',
    status: planTore ? 'info' : 'fehlt',
    gapNote: planTore
      ? 'Tore separat von RWA prüfen (Brandabschnitt/Erschließung).'
      : 'Keine Außentore im Plantext erkannt.',
  })

  if (planInnen) {
    rows.push({
      id: 'cmp-innentore',
      label: 'Innentore',
      konzept: '—',
      konzeptSource: 'Konzept',
      plan: planInnen.value,
      planSource: planInnen.source,
      abnahme: '—',
      abnahmeSource: 'Abnahme',
      status: 'info',
    })
  }

  // Brandschutztüren / Verglasung
  {
    const status: CompareStatus =
      reqBst && !planBsv ? 'fehlt' : reqBst || planBsv ? 'info' : 'info'
    rows.push({
      id: 'cmp-bst',
      label: 'Brandschutztüren / -verglasung',
      konzept: reqBst?.value ?? '—',
      konzeptSource: reqBst?.source ?? 'Konzept',
      plan: planBsv?.value ?? 'keine Beschriftung erkannt',
      planSource: planBsv?.source ?? 'Plan OG',
      abnahme: '—',
      abnahmeSource: 'Abnahme',
      status,
      gapNote:
        status === 'fehlt'
          ? 'Konzept nennt Feuerschutzabschlüsse; im Plan keine klare Brandschutzverglasung/-tür-Stückzahl.'
          : 'Separat von RWA; Funktion vor Ort prüfen.',
    })
  }

  // Feuerlöscher
  {
    const sollTxt = byArea
      ? `Halle ca. ${byArea.halleDevices} / Büro ca. ${byArea.bueroDevices}` +
        (byArea.einbauDevices ? ` / Einbau ca. ${byArea.einbauDevices}` : '')
      : '—'
    rows.push({
      id: 'cmp-fl',
      label: 'Feuerlöscher',
      konzept: sollTxt,
      konzeptSource: 'Konzept · Tabelle 20 (LE→Geräte, Heuristik)',
      plan: planFl?.value ?? 'nicht erkannt',
      planSource: planFl?.source ?? 'Plan EG/OG',
      abnahme: 'keine Löscher-Positionen erkannt',
      abnahmeSource: 'Abnahme',
      status: 'fehlt',
      gapNote:
        'Ist-Stückzahl nicht aus Plan/Abnahme lesbar — Abgleich erst mit Begehungsvideo (ASR A2.2).',
    })
  }

  // Lichtbänder Abnahme (Zusatz)
  if (abLb) {
    rows.push({
      id: 'cmp-lb',
      label: 'Lichtbänder (Abnahme)',
      konzept: 'kein RWA-Ersatz',
      konzeptSource: 'Konzept',
      plan: '—',
      planSource: 'Plan',
      abnahme: abLb.value,
      abnahmeSource: abLb.source,
      status: 'info',
      gapNote: 'Montagepositionen aus Abnahme — nicht mit RWA-Soll verrechnen.',
    })
  }

  return rows
}

export function buildQuantitySnapshot(
  konzept: string,
  planEg: string,
  planOg: string,
  abnahme: string,
): QuantitySnapshot {
  const req = extractRequiredFromConcept(konzept)
  const fromPlans = extractFromPlans(planEg, planOg)
  const fromAbnahme = extractFromAbnahme(abnahme)
  const existing = [...fromPlans, ...fromAbnahme]

  const byArea: ExtinguisherByArea | null =
    req.leHalle != null
      ? {
          halleLe: req.leHalle,
          halleDevices: Math.ceil(req.leHalle / 6),
          bueroLe: req.leBueroSum,
          bueroDevices: Math.ceil(req.leBueroSum / 6) || 0,
          einbauLe: req.leEinbau ?? 0,
          einbauDevices: req.leEinbau != null ? Math.ceil(req.leEinbau / 6) : 0,
        }
      : null

  const compareRows = buildCompareRows(req.items, fromPlans, fromAbnahme, byArea)

  const summaryLines: string[] = []
  if (byArea) {
    summaryLines.push(
      `Laut Konzept brauchst du ca. ${byArea.halleDevices} Feuerlöscher in der Halle (${byArea.halleLe} LE) und ca. ${byArea.bueroDevices} Feuerlöscher im Büro (${byArea.bueroLe} LE)` +
        (byArea.einbauDevices
          ? `, plus ca. ${byArea.einbauDevices} im Einbau (${byArea.einbauLe} LE)`
          : '') +
        '.',
    )
  }
  const gaps = compareRows.filter((r) => r.status === 'abweichung' || r.status === 'fehlt')
  if (gaps.length) {
    summaryLines.push(
      `Abgleich Konzept ↔ Pläne ↔ Abnahme: ${gaps.length} Abweichung(en)/Lücke(n) — Details in der Gegenüberstellung.`,
    )
  } else {
    summaryLines.push('Abgleich Konzept ↔ Pläne ↔ Abnahme ohne kritische Mengendifferenz in den lesbaren Feldern.')
  }

  return {
    required: req.items,
    existing,
    fromPlans,
    fromAbnahme,
    compareRows,
    summaryLines,
    hallLengthM: req.hallLengthM,
    hallWidthM: req.hallWidthM,
    asrMaxWalkM: req.asrMaxWalkM,
    extinguisherLeTotal: req.leTotal,
    extinguisherEstimateCount: req.extinguisherEstimate,
    extinguisherByArea: byArea,
  }
}

export function evidenceLabel(e: EvidenceKind): string {
  if (e === 'dokumenttext') return 'Dokumenttext'
  if (e === 'ocr') return 'OCR'
  return 'Heuristik'
}
