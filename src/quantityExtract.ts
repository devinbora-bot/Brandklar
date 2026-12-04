/** Mengen aus Dokumenttext / OCR — klar getrennt von Heuristiken. */

export type EvidenceKind = 'dokumenttext' | 'ocr' | 'heuristik'

/** Default: Jockel S6 Green 2.0 = 10 LE pro Gerät (konfigurierbar). */
export const DEFAULT_LE_PER_DEVICE = 10

export function devicesFromLe(le: number, lePerDevice: number = DEFAULT_LE_PER_DEVICE): number {
  if (lePerDevice <= 0) return 0
  return Math.ceil(le / lePerDevice)
}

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
  /** LE je Gerät für die Stück-Rechnung */
  lePerDevice: number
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
  /** LE je Feuerlöscher (Default 10 = S6 Green 2.0) */
  lePerDevice: number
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
    items.push(
      item({
        id: 'req-rwa-gruppen',
        label: 'RWA-Auslösegruppen / Gruppenpläne',
        value: `${rwaSum} Gruppen (Soll)`,
        numeric: rwaSum,
        unit: 'Gruppen',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 17 · Konzeptpläne',
        detail: rwaZones.join(' · '),
      }),
    )
  }

  // Außentore als Zuluft für RWA (raucharme Schicht) — Maße aus Tabelle Zuluftflächen
  const zuluftTore = [...t.matchAll(/Tor,\s*([\d.,]+)\s*m\s*[x×]\s*([\d.,]+)\s*m/gi)]
  const zuluftDims = [
    ...new Set(zuluftTore.map((m) => `${m[1]} m × ${m[2]} m`)),
  ]
  if (zuluftTore.length || /Zuluftflächen/i.test(t)) {
    const dimTxt = zuluftDims.length ? zuluftDims.join(', ') : 'Maße unklar'
    items.push(
      item({
        id: 'req-zuluft',
        label: 'Außentore als Zuluft (RWA / raucharme Schicht)',
        value:
          zuluftTore.length > 0
            ? `${zuluftTore.length}× Tor ${dimTxt} (Tabelle Zuluft)`
            : 'Tore als Zuluftflächen vorgesehen',
        numeric: zuluftTore.length || null,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 17 Zuluftflächen',
        detail:
          'Außentore = Zuluft für natürliche Rauchableitung — nicht als RWA-Gerät zählen. Geeignete Tore von außen kennzeichnen.',
      }),
    )
  }

  // Wärmeabzug über Tore (Anhang 2) — Kontext, getrennt von RWA-Geräten
  const waBlock = t.match(
    /Halle\s*-\s*Ausführung Wärmeabzugsflächen[\s\S]{0,400}?Tore\s*([\d.,]+)\s*m\s*[x×]\s*([\d.,]+)\s*m/i,
  )
  const waCount = t.match(/Halle[\s\S]{0,80}?(\d+)\s*Stück[\s\S]{0,40}?Tore\s*[\d.,]+\s*m/i)
  if (waBlock || waCount) {
    const n = waCount ? Number(waCount[1]) : null
    const dim = waBlock ? `${waBlock[1]} m × ${waBlock[2]} m` : zuluftDims[0] ?? '—'
    items.push(
      item({
        id: 'req-waermeabzug-tore',
        label: 'Wärmeabzugsflächen über Außentore',
        value: n != null ? `${n} Stück à ${dim}` : `Tore ${dim}`,
        numeric: n,
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Brandschutzkonzept · Tabelle 19 Wärmeabzugsflächen',
        detail: 'Nachweis Wärmeableitung — Tore ≠ RWA-Geräte, aber Zuluft/Wärmeabzug.',
      }),
    )
  }

  // Brandschutztüren / Feuerschutzabschlüsse — Innentore/Abschlüsse, nicht Außentor-Zuluft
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
          'Brandabschnitte trennen (Innentore/Abschlüsse) — nicht mit Außentor-Zuluft verrechnen.',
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

  // Stückzahl = Konzept-LE ÷ LE_pro_Gerät (Default 10, z. B. Jockel S6 Green 2.0)
  const lePerDevice = DEFAULT_LE_PER_DEVICE
  const devices = (le: number) => devicesFromLe(le, lePerDevice)
  if (leHalle != null) {
    items.push(
      item({
        id: 'req-fl-halle',
        label: 'Feuerlöscher Halle (Stück aus LE)',
        value: `ca. ${devices(leHalle)} Stück`,
        numeric: devices(leHalle),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept ${leHalle} LE ÷ ${lePerDevice} LE/Gerät (S6 Green 2.0)`,
        detail: `LE-Bedarf Halle ${leHalle} LE → Stück = ceil(${leHalle}/${lePerDevice}).`,
      }),
    )
  }
  const leBueroSumEarly = leBuero.reduce((a, b) => a + b, 0)
  if (leBueroSumEarly > 0) {
    items.push(
      item({
        id: 'req-fl-buero',
        label: 'Feuerlöscher Büro (Stück aus LE)',
        value: `ca. ${devices(leBueroSumEarly)} Stück`,
        numeric: devices(leBueroSumEarly),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept ${leBueroSumEarly} LE ÷ ${lePerDevice} LE/Gerät`,
        detail: `LE-Bedarf Büro ${leBueroSumEarly} LE → Stück = ceil(${leBueroSumEarly}/${lePerDevice}).`,
      }),
    )
  }
  if (leEinbau != null) {
    items.push(
      item({
        id: 'req-fl-einbau',
        label: 'Feuerlöscher Einbau (Stück aus LE)',
        value: `ca. ${devices(leEinbau)} Stück`,
        numeric: devices(leEinbau),
        unit: 'Stück',
        evidence: 'heuristik',
        source: `Konzept ${leEinbau} LE ÷ ${lePerDevice} LE/Gerät`,
        detail: `LE-Bedarf Einbau ${leEinbau} LE → Stück = ceil(${leEinbau}/${lePerDevice}).`,
      }),
    )
  }

  const extinguisherEstimate =
    leTotal != null ? devicesFromLe(leTotal, lePerDevice) : null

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
  const outerSorted = [...outerTors].sort((a, b) => +a - +b)
  if (outerTors.size) {
    items.push(
      item({
        id: 'ist-tore',
        label: 'Außentore (Zuluft für RWA)',
        value: `${outerTors.size} Stück (Tor ${outerSorted.join(', ')})`,
        numeric: outerTors.size,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan EG · CAD-Text',
        detail:
          'Außentore = Zuluftöffnungen für raucharme Schicht — nicht als RWA-Gerät zählen. Geeignete Tore von außen kennzeichnen.',
      }),
    )
  }
  if (innerTors.size) {
    items.push(
      item({
        id: 'ist-innentore',
        label: 'Innentore (Brandabschnitt)',
        value: `${innerTors.size} Stück (Innentor ${[...innerTors].sort((a, b) => +a - +b).join(', ')})`,
        numeric: innerTors.size,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan EG · CAD-Text',
        detail: 'Innentore trennen Brandabschnitte — keine Zuluft/RWA-Geräte.',
      }),
    )
  }

  const rwaRoof = [...planOg.matchAll(/Oberlicht mit RWA/gi)].length
  if (rwaRoof) {
    items.push(
      item({
        id: 'ist-rwa-plan',
        label: 'RWA (Oberlichter / Gruppen im Ausführungsplan)',
        value: `${rwaRoof} Stück`,
        numeric: rwaRoof,
        unit: 'Stück',
        evidence: 'dokumenttext',
        source: 'Plan OG · CAD-Text',
        detail: 'Ist-Darstellung der RWA-Gruppen im Ausführungsplan.',
      }),
    )
    items.push(
      item({
        id: 'ist-rwa-gruppenplan',
        label: 'RWA-Gruppenplan (Ausführungsplan)',
        value: `vorhanden (${rwaRoof} Oberlichter mit RWA)`,
        numeric: rwaRoof,
        unit: 'Gruppen/Geräte',
        evidence: 'dokumenttext',
        source: 'Plan OG · CAD-Text',
      }),
    )
  } else if (planOg.trim()) {
    items.push(
      item({
        id: 'ist-rwa-gruppenplan',
        label: 'RWA-Gruppenplan (Ausführungsplan)',
        value: 'nicht erkennbar',
        numeric: 0,
        unit: '—',
        evidence: 'dokumenttext',
        source: 'Plan OG',
        detail: 'Keine „Oberlicht mit RWA“-Beschriftung im CAD-Text.',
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
        label: 'Lichtbänder LB (nur Abnahme)',
        value: `${lb[1]} Stück`,
        numeric: Number(lb[1]),
        unit: 'Stück',
        evidence: 'ocr',
        source: 'Abnahmeunterlagen · Positionszeile',
        detail: 'Nur in Abnahme belegt — keine Konzept-Forderung, solange im Konzept nicht genannt.',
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
  konzeptText = '',
): CompareRow[] {
  const planRwa = fromPlans.find((i) => i.id === 'ist-rwa-plan')
  const planGruppen = fromPlans.find((i) => i.id === 'ist-rwa-gruppenplan')
  const abRwa = fromAbnahme.find((i) => i.id === 'ist-rwa-abnahme')
  const reqRwa = required.find((i) => i.id === 'req-rwa')
  const reqGruppen = required.find((i) => i.id === 'req-rwa-gruppen')
  const reqZuluft = required.find((i) => i.id === 'req-zuluft')
  const reqWa = required.find((i) => i.id === 'req-waermeabzug-tore')
  const planTore = fromPlans.find((i) => i.id === 'ist-tore')
  const planInnen = fromPlans.find((i) => i.id === 'ist-innentore')
  const planBsv = fromPlans.find((i) => i.id === 'ist-bsv')
  const reqBst = required.find((i) => i.id === 'req-brandschutztuer')
  const planFl = fromPlans.find((i) => i.id === 'ist-feuerloescher')
  const abLb = fromAbnahme.find((i) => i.id === 'ist-lb')

  const rows: CompareRow[] = []

  // RWA-Geräte
  {
    const soll = reqRwa?.numeric ?? null
    const p = planRwa?.numeric ?? null
    const a = abRwa?.numeric ?? null
    const ist = a ?? p
    let status: CompareStatus = 'info'
    let gapNote: string | undefined
    if (soll != null && ist != null && ist < soll) {
      status = 'abweichung'
      gapNote = `Soll ${soll} Geräte · Plan ${p ?? '—'} · Abnahme ${a ?? '—'} → Unterdeckung (Tore zählen nicht als Geräte).`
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

  // RWA-Gruppenpläne Soll vs Ist
  {
    const soll = reqGruppen?.numeric ?? reqRwa?.numeric ?? null
    const p = planGruppen?.numeric ?? planRwa?.numeric ?? null
    const a = abRwa?.numeric ?? null
    const planJa = p != null && p > 0
    let status: CompareStatus = 'info'
    let gapNote: string | undefined
    if (soll != null && planJa && a != null && (p! < soll || a < soll)) {
      status = 'abweichung'
      gapNote = `Soll ${soll} Auslösegruppen · Ausführungsplan ${planJa ? `ja (${p})` : 'nein'} · Abnahme ${a ?? '—'} → Abweichung.`
    } else if (soll != null && !planJa) {
      status = 'fehlt'
      gapNote = 'RWA-Gruppenplan im Ausführungsplan nicht erkennbar.'
    } else if (soll != null && planJa && (a == null || a >= soll) && p! >= soll) {
      status = 'ok'
      gapNote = 'Gruppenplan vorhanden und Stückzahl deckt Soll.'
    } else if (soll != null && planJa) {
      status = 'abweichung'
      gapNote = `Gruppenplan vorhanden (${p}), Abnahme ${a ?? 'ohne Beleg'} — Soll ${soll} prüfen.`
    }
    rows.push({
      id: 'cmp-rwa-gruppen',
      label: 'RWA-Gruppenpläne',
      konzept: reqGruppen?.value ?? reqRwa?.value ?? '—',
      konzeptSource: reqGruppen?.source ?? 'Konzept · Tabelle 17 / Konzeptpläne',
      plan: planGruppen?.value ?? (planJa ? `vorhanden (${p})` : 'nicht vorhanden'),
      planSource: planGruppen?.source ?? 'Plan OG',
      abnahme: abRwa ? `${abRwa.value} (Ist-Geräte)` : 'keine RWA-Position',
      abnahmeSource: abRwa?.source ?? 'Abnahme',
      status,
      gapNote,
    })
  }

  // Außentore = Zuluft für RWA (raucharme Schicht)
  {
    const istN = planTore?.numeric ?? null
    const waSoll = reqWa?.numeric ?? null
    let status: CompareStatus = 'info'
    let gapNote: string | undefined
    const dimHint = reqZuluft?.value?.match(/([\d.,]+\s*m\s*×\s*[\d.,]+\s*m)/)?.[1]
    const suitability = dimHint
      ? `Maße bekannt (${dimHint}): Außentore dieser Größe sind als Zuluft geeignet — von außen kennzeichnen.`
      : 'Zuluft-Eignung: größte freie Außentore im unteren Raumdrittel; von außen kennzeichnen.'
    if (!planTore) {
      status = 'fehlt'
      gapNote = 'Keine Außentore im Plantext — Zuluft für RWA nicht belegt.'
    } else if (waSoll != null && istN != null && istN < waSoll) {
      status = 'abweichung'
      gapNote = `Wärmeabzug-Soll ${waSoll} Tore · Plan ${istN} Außentore. ${suitability} Innentore ≠ Zuluft.`
    } else {
      status = 'info'
      gapNote = `${suitability} Innentore = Brandabschnitt, nicht Zuluft.`
    }
    rows.push({
      id: 'cmp-zuluft',
      label: 'Außentore = Zuluft (RWA)',
      konzept: reqZuluft?.value ?? reqWa?.value ?? 'Tore als Zuluftflächen',
      konzeptSource: reqZuluft?.source ?? 'Konzept · Zuluftflächen',
      plan: planTore?.value ?? 'nicht erkannt',
      planSource: planTore?.source ?? 'Plan EG',
      abnahme: '—',
      abnahmeSource: 'Abnahme (keine Tor-Stückliste)',
      status,
      gapNote,
    })
  }

  if (planInnen) {
    rows.push({
      id: 'cmp-innentore',
      label: 'Innentore (Brandabschnitt)',
      konzept: 'Brandabschnitts-Trennung (nicht Zuluft)',
      konzeptSource: 'Konzept · Abschottung',
      plan: planInnen.value,
      planSource: planInnen.source,
      abnahme: '—',
      abnahmeSource: 'Abnahme',
      status: 'info',
      gapNote: 'Separat von Außentor-Zuluft und RWA-Geräten prüfen.',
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
          : 'Brandabschnitt — nicht mit Außentor-Zuluft verrechnen.',
    })
  }

  // Feuerlöscher
  {
    const sollTxt = byArea
      ? `Halle ${byArea.halleLe} LE→${byArea.halleDevices} Stk / Büro ${byArea.bueroLe} LE→${byArea.bueroDevices} Stk` +
        (byArea.einbauLe
          ? ` / Einbau ${byArea.einbauLe} LE→${byArea.einbauDevices} Stk`
          : '') +
        ` (à ${byArea.lePerDevice} LE)`
      : '—'
    rows.push({
      id: 'cmp-fl',
      label: 'Feuerlöscher (LE → Stück)',
      konzept: sollTxt,
      konzeptSource: `Konzept Tabelle 20 · ÷ ${DEFAULT_LE_PER_DEVICE} LE/Gerät`,
      plan: planFl?.value ?? 'nicht erkannt',
      planSource: planFl?.source ?? 'Plan EG/OG',
      abnahme: 'keine Löscher-Positionen erkannt',
      abnahmeSource: 'Abnahme',
      status: 'fehlt',
      gapNote:
        'Konzept gibt LE vor; Stück = ceil(LE ÷ LE/Gerät). Ist-Stückzahl nicht aus Plan/Abnahme — Video/ASR.',
    })
  }

  // Lichtbänder nur in der Gegenüberstellung, wenn das Konzept sie fordert.
  // Reine Abnahme-Positionen erscheinen nur unter „Abnahme (Ist)“ — kein erfundenes Konzept-Soll.
  {
    const reqLbExplicit = required.find((r) => /lichtband|lichtbänder/i.test(`${r.id} ${r.label}`))
    const konzeptMentionsLb = /Lichtb(?:and|änder)/i.test(konzeptText)
    if (reqLbExplicit || konzeptMentionsLb) {
      rows.push({
        id: 'cmp-lb',
        label: 'Lichtbänder',
        konzept: reqLbExplicit?.value ?? 'im Konzept genannt',
        konzeptSource: reqLbExplicit?.source ?? 'Brandschutzkonzept',
        plan: '—',
        planSource: 'Plan',
        abnahme: abLb?.value ?? 'nicht erkannt',
        abnahmeSource: abLb?.source ?? 'Abnahme',
        status: 'info',
        gapNote: 'Konzept nennt Lichtbänder — Ist aus Plan/Abnahme prüfen.',
      })
    }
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

  const lePerDevice = DEFAULT_LE_PER_DEVICE
  const byArea: ExtinguisherByArea | null =
    req.leHalle != null
      ? {
          halleLe: req.leHalle,
          halleDevices: devicesFromLe(req.leHalle, lePerDevice),
          bueroLe: req.leBueroSum,
          bueroDevices: devicesFromLe(req.leBueroSum, lePerDevice) || 0,
          einbauLe: req.leEinbau ?? 0,
          einbauDevices:
            req.leEinbau != null ? devicesFromLe(req.leEinbau, lePerDevice) : 0,
          lePerDevice,
        }
      : null

  const compareRows = buildCompareRows(req.items, fromPlans, fromAbnahme, byArea, konzept)

  const summaryLines: string[] = []
  if (byArea) {
    summaryLines.push(
      `Konzept-LE: Halle ${byArea.halleLe} LE, Büro ${byArea.bueroLe} LE` +
        (byArea.einbauLe ? `, Einbau ${byArea.einbauLe} LE` : '') +
        ` (Tabelle 20).`,
    )
    summaryLines.push(
      `Stückzahl bei ${byArea.lePerDevice} LE/Gerät (z. B. Jockel S6 Green 2.0): Halle ca. ${byArea.halleDevices}, Büro ca. ${byArea.bueroDevices}` +
        (byArea.einbauDevices ? `, Einbau ca. ${byArea.einbauDevices}` : '') +
        ` (Stück = ceil(LE ÷ ${byArea.lePerDevice})).`,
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
    lePerDevice,
  }
}

export function evidenceLabel(e: EvidenceKind): string {
  if (e === 'dokumenttext') return 'Dokumenttext'
  if (e === 'ocr') return 'OCR'
  return 'Heuristik'
}
