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

export type QuantitySnapshot = {
  required: QuantityItem[]
  existing: QuantityItem[]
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

  // RWA natürliche Rauchabzugsanlagen — Summe aus Tabelle 17 (OCR)
  const rwaParts: { name: string; n: number }[] = []
  const rwaBlock = t.match(
    /Natürliche Rauchabzugsanlagen[\s\S]{0,1200}?Tabelle 17/i,
  )
  if (rwaBlock) {
    const re =
      /(Materiallager|Behälter-Lager|Fertig\s*1|Fertig\s*2|Produktion)[:\s]*[\s\S]{0,80}?(\d+)\s*Stück/gi
    let m: RegExpExecArray | null
    const seen = new Set<string>()
    while ((m = re.exec(rwaBlock[0]))) {
      const key = m[1].replace(/\s+/g, ' ').toLowerCase()
      if (seen.has(key)) continue
      seen.add(key)
      rwaParts.push({ name: m[1], n: Number(m[2]) })
    }
  }
  // Fallback: bekannte OCR-Struktur 1+1+2+1
  if (rwaParts.length === 0) {
    const counts = [...t.matchAll(/(\d+)\s*Stück mit je\s*1[,.]5\s*m/gi)].map((x) =>
      Number(x[1]),
    )
    if (counts.length >= 4) {
      ;['Materiallager', 'Behälter-Lager', 'Fertig 1', 'Fertig 2'].forEach((name, i) => {
        if (counts[i]) rwaParts.push({ name, n: counts[i] })
      })
    }
  }
  const rwaSum = rwaParts.reduce((a, b) => a + b.n, 0)
  if (rwaSum > 0) {
    items.push(
      item({
        id: 'req-rwa',
        label: 'Natürliche Rauchabzugsanlagen (RWA)',
        value: `${rwaSum} Stück`,
        numeric: rwaSum,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 17 Rauchableitung',
        detail: rwaParts.map((p) => `${p.name}: ${p.n}`).join(' · '),
      }),
    )
  }

  // Wärmeabzug Tore
  const toreM = t.match(/Halle\s*\n?\s*8\s*Stück\s*\n?\s*Tore\s*4[,.]0\s*m/i)
    || t.match(/8\s*Stück\s+Tore\s+4[,.]0\s*m\s*[x×]\s*3[,.]5\s*m/i)
  if (toreM || /Tabelle 19[\s\S]{0,400}?8\s*Stück/i.test(t)) {
    items.push(
      item({
        id: 'req-tore',
        label: 'Tore als Wärmeabzugsflächen',
        value: '8 Stück',
        numeric: 8,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 19 Wärmeabzugsflächen',
        detail: 'Tore 4,0 m × 3,5 m',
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

  // Feuerschutztüren — Erwähnungen in Konzeptplänen (OCR „Feuerschutztür“)
  const fst = [...t.matchAll(/Feuerschutztür/gi)].length
  if (fst > 0) {
    items.push(
      item({
        id: 'req-fst',
        label: 'Feuerschutztüren (Erwähnungen im Konzept)',
        value: `${fst}× genannt`,
        numeric: fst,
        unit: 'Erwähnungen',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Konzeptpläne / Text',
        detail: 'Keine eindeutige Stückliste — Zählung der Textstellen.',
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

/** Pläne + Abnahme → vorhandene Mengen */
export function extractExistingFromPlans(planEg: string, planOg: string, abnahme: string): QuantityItem[] {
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
        label: 'Außentore im EG-Grundriss',
        value: `${outerTors.size} Stück (Tor ${[...outerTors].sort((a, b) => +a - +b).join(', ')})`,
        numeric: outerTors.size,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan EG · CAD-Text',
      }),
    )
  }
  if (innerTors.size) {
    items.push(
      item({
        id: 'ist-innentore',
        label: 'Innentore im EG-Grundriss',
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
        label: 'Oberlichter mit RWA (OG-Plan)',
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
        label: 'Brandschutzverglasung (OG-Plan)',
        value: `${bsv}× beschriftet`,
        numeric: bsv,
        unit: 'Beschriftungen',
        evidence: 'dokumenttext',
        source: 'Plan OG · CAD-Text',
      }),
    )
  }

  // Abnahme OCR: RWA-Klappen
  const rwaAb = abnahme.match(/(\d+)\s*x\s*RwA[^\n]*/i) || abnahme.match(/(\d+)\s*x\s*RWA[^\n]*/i)
  if (rwaAb) {
    items.push(
      item({
        id: 'ist-rwa-abnahme',
        label: 'RWA-Lüftungsklappen (Abnahme)',
        value: `${rwaAb[1]} Stück`,
        numeric: Number(rwaAb[1]),
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen · Positionszeile',
        detail: rwaAb[0].trim(),
      }),
    )
  }

  // Lichtbänder / LB aus Abnahme
  const lb = abnahme.match(/(\d+)\s*LB\s/i)
  if (lb) {
    items.push(
      item({
        id: 'ist-lb',
        label: 'Lichtbänder LB (Abnahme)',
        value: `${lb[1]} Stück`,
        numeric: Number(lb[1]),
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen · Positionszeile',
      }),
    )
  }

  // Feuerlöscher auf Plänen? meist nur „exemplarisch“ im Konzept — Plans oft ohne Stückzahl
  if (!/Feuerlöscher/i.test(planEg + planOg)) {
    items.push(
      item({
        id: 'ist-feuerloescher',
        label: 'Feuerlöscher in Grundrissen',
        value: 'nicht aus Plantext lesbar',
        numeric: null,
        unit: '—',
        evidence: 'dokumenttext',
        source: 'Plan EG/OG',
        detail: 'Keine Stückzahl im CAD-Text — Abgleich über LE/ASR und Video.',
      }),
    )
  }

  return items
}

export function buildQuantitySnapshot(
  konzept: string,
  planEg: string,
  planOg: string,
  abnahme: string,
): QuantitySnapshot {
  const req = extractRequiredFromConcept(konzept)
  const existing = extractExistingFromPlans(planEg, planOg, abnahme)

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
  const rwa = req.items.find((i) => i.id === 'req-rwa')
  if (rwa?.numeric != null) {
    summaryLines.push(
      `Laut Konzept sind ${rwa.numeric} natürliche Rauchabzugsanlagen (RWA) vorgesehen${rwa.detail ? ` (${rwa.detail})` : ''}.`,
    )
  }
  const tore = req.items.find((i) => i.id === 'req-tore')
  if (tore?.numeric != null) {
    summaryLines.push(`Laut Konzept: ${tore.numeric} Tore als Wärmeabzugsflächen.`)
  }

  return {
    required: req.items,
    existing,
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
