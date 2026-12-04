import type { AnalysisResult, AreaData, ConceptData, Finding, VignetteEntry } from './types'
import { demoVignettes, formatFileSize } from './mockAnalysis'
import {
  buildQuantitySnapshot,
  type QuantitySnapshot,
} from './quantityExtract'

export type FolderManifest = {
  id: string
  label: string
  desktopPath: string
  objectName: string
  address: string
  inspector: string
  areaName: string
  files: {
    konzeptPdf: string
    konzeptText: string
    planEg: string
    planOg: string
    planEgText: string
    planOgText: string
    abnahmePdf: string
    abnahmeText: string
    previewEg?: string | null
    previewOg?: string | null
  }
}

export type FolderTexts = {
  konzept: string
  planEg: string
  planOg: string
  abnahme: string
}

export type LoadedFolder = {
  manifest: FolderManifest
  texts: FolderTexts
  source: 'desktop-bundle' | 'verzeichnis'
  fileNames: string[]
  quantities: QuantitySnapshot
}

const BASE = '/Brandklar'

async function fetchText(rel: string): Promise<string> {
  const res = await fetch(`${BASE}/${rel.split('/').map(encodeURIComponent).join('/')}`)
  if (!res.ok) throw new Error(`Text nicht ladbar: ${rel}`)
  return res.text()
}

function withQuantities(
  base: Omit<LoadedFolder, 'quantities'>,
): LoadedFolder {
  const quantities = buildQuantitySnapshot(
    base.texts.konzept,
    base.texts.planEg,
    base.texts.planOg,
    base.texts.abnahme,
  )
  return { ...base, quantities }
}

export async function loadBundledBrandklarFolder(): Promise<LoadedFolder> {
  const manRes = await fetch(`${BASE}/manifest.json`)
  if (!manRes.ok) throw new Error('Manifest nicht gefunden')
  const manifest = (await manRes.json()) as FolderManifest
  const [konzept, planEg, planOg, abnahme] = await Promise.all([
    fetchText(manifest.files.konzeptText),
    fetchText(manifest.files.planEgText),
    fetchText(manifest.files.planOgText),
    fetchText(manifest.files.abnahmeText),
  ])
  return withQuantities({
    manifest,
    texts: { konzept, planEg, planOg, abnahme },
    source: 'desktop-bundle',
    fileNames: [
      manifest.files.konzeptPdf,
      manifest.files.planEg,
      manifest.files.planOg,
      manifest.files.abnahmePdf,
    ],
  })
}

/** Ordner vom Dateisystem (z. B. Desktop/Brandklar) via Verzeichnisauswahl */
export async function loadFolderFromFileList(files: FileList | File[]): Promise<LoadedFolder> {
  const list = Array.from(files)
  const byName = new Map(list.map((f) => [f.name, f]))
  const names = list.map((f) => f.name)

  const konzeptFile =
    list.find((f) => /brandschutzkonzept/i.test(f.name) && f.name.endsWith('.pdf')) ?? null
  const egFile = list.find((f) => /erdgeschoss/i.test(f.name) && f.name.endsWith('.pdf')) ?? null
  const ogFile = list.find((f) => /obergeschoss/i.test(f.name) && f.name.endsWith('.pdf')) ?? null
  const abnahmeFile = list.find((f) => /abnahme/i.test(f.name) && f.name.endsWith('.pdf')) ?? null

  if (!konzeptFile || !egFile) {
    throw new Error(
      'Im Ordner fehlen Brandschutzkonzept oder EG-Plan (PDF). Erwartet: Konzept, Halle EG/OG, Abnahme.',
    )
  }

  async function readNamed(...parts: string[]) {
    for (const p of parts) {
      const f = byName.get(p)
      if (f) return f.text()
    }
    return ''
  }

  // Wenn nur PDFs gewählt: Bundle-Texte nachladen (OCR-Auszüge)
  let konzeptTxt = await readNamed(
    ...names.filter((n) => /brandschutzkonzept/i.test(n) && n.endsWith('.txt')),
  )
  let egTxt = await readNamed(...names.filter((n) => /erdgeschoss/i.test(n) && n.endsWith('.txt')))
  let ogTxt = await readNamed(...names.filter((n) => /obergeschoss/i.test(n) && n.endsWith('.txt')))
  let abTxt = await readNamed(...names.filter((n) => /abnahme/i.test(n) && n.endsWith('.txt')))

  if (!konzeptTxt || !egTxt) {
    try {
      const bundled = await loadBundledBrandklarFolder()
      konzeptTxt = konzeptTxt || bundled.texts.konzept
      egTxt = egTxt || bundled.texts.planEg
      ogTxt = ogTxt || bundled.texts.planOg
      abTxt = abTxt || bundled.texts.abnahme
    } catch {
      /* ignore */
    }
  }

  const manifest: FolderManifest = {
    id: 'verzeichnis',
    label: 'Ausgewählter Ordner',
    desktopPath: 'Lokal ausgewählt',
    objectName: 'Oknal Fertigungshalle (aus Ordner)',
    address: 'Bleichereistraße 9, 48565 Steinfurt',
    inspector: '',
    areaName: 'Halle Oknal',
    files: {
      konzeptPdf: konzeptFile.name,
      konzeptText: '',
      planEg: egFile.name,
      planOg: ogFile?.name ?? '',
      planEgText: '',
      planOgText: '',
      abnahmePdf: abnahmeFile?.name ?? '',
      abnahmeText: '',
    },
  }

  return withQuantities({
    manifest,
    texts: {
      konzept: konzeptTxt || `Quelle: ${konzeptFile.name}`,
      planEg: egTxt || `Plan: ${egFile.name}`,
      planOg: ogTxt || (ogFile ? `Plan: ${ogFile.name}` : ''),
      abnahme: abTxt || (abnahmeFile ? `Abnahme: ${abnahmeFile.name}` : ''),
    },
    source: 'verzeichnis',
    fileNames: names.filter((n) => !n.startsWith('._')),
  })
}

export function conceptFromFolder(loaded: LoadedFolder): ConceptData {
  const snippet = loaded.texts.konzept
    .replace(/===== PAGE \d+ =====/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 8000)
  return {
    objectName: loaded.manifest.objectName,
    address: loaded.manifest.address,
    inspector: loaded.manifest.inspector || 'Prüfung vor Ort',
    conceptText:
      snippet ||
      `Brandschutzkonzept geladen aus ${loaded.manifest.files.konzeptPdf}.`,
    sourceLabel: `${loaded.manifest.files.konzeptPdf} · ${loaded.manifest.desktopPath}`,
  }
}

export function areaFromFolder(loaded: LoadedFolder): AreaData {
  const preview = loaded.manifest.files.previewEg
    ? `${BASE}/${loaded.manifest.files.previewEg}`
    : undefined
  return {
    name: loaded.manifest.areaName,
    plan: {
      fileName: `${loaded.manifest.areaName} Plan — ${loaded.manifest.files.planEg}`,
      sizeLabel: 'PDF',
      kind: 'pdf',
      previewUrl: preview,
    },
    video: null,
    videoKind: 'none',
  }
}

export function vignettenFromFolder(loaded: LoadedFolder): VignetteEntry[] {
  const base = demoVignettes('alles_ok')
  const ab = loaded.texts.abnahme
  if (/RWA|RwA|Lüftungsklp/i.test(ab) || /17\.11\.2025/.test(ab)) {
    return base.map((v) =>
      v.kind === 'rwa'
        ? {
            ...v,
            photoName: loaded.manifest.files.abnahmePdf || 'Abnahmeunterlagen.pdf',
            inspectedAt: '2025-11-17',
            dueAt: '2026-11-17',
            overdue: false,
            demoLoaded: true,
          }
        : v,
    )
  }
  return base
}

/** Mengenvergleich + ASR A2.2 aus Ordnertexten */
export function buildFolderAnalysis(loaded: LoadedFolder): AnalysisResult {
  const q = loaded.quantities
  const hall = loaded.manifest.areaName
  const now = new Date()
  const analyzedAt = now.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })

  const normsChecked = [
    'BauO NRW / BauPrüfVO — Brandschutzkonzept',
    'MIndBauRL — Industriebau / Brandabschnitte',
    'DIN 18232 — RWA',
    'ASR A2.2 — Löschmittel / Laufwege',
    'DIN ISO 7010 — Kennzeichnung',
  ]

  const findings: Finding[] = []
  const summaryGood: string[] = []
  const summaryBad: string[] = []

  const reqRwa = q.required.find((i) => i.id === 'req-rwa')
  const istRwaPlan = q.existing.find((i) => i.id === 'ist-rwa-plan')
  const istRwaAb = q.existing.find((i) => i.id === 'ist-rwa-abnahme')
  const istRwa = istRwaAb?.numeric ?? istRwaPlan?.numeric ?? null

  if (reqRwa?.numeric != null && istRwa != null) {
    if (istRwa < reqRwa.numeric) {
      findings.push({
        id: 'cmp-rwa',
        title: `RWA: Konzept ${reqRwa.numeric} · Ist ${istRwa}`,
        severity: 'kritisch',
        location: hall,
        source: 'konzept',
        detail:
          `Aus dem Konzept (OCR, Tabelle 17) ergeben sich ${reqRwa.numeric} natürliche Rauchabzugsanlagen` +
          (reqRwa.detail ? ` (${reqRwa.detail})` : '') +
          `. Im Ist stehen ${istRwa} (Plan OG: ${istRwaPlan?.value ?? '—'}; Abnahme: ${istRwaAb?.value ?? '—'}).`,
        measure: `Differenz schließen: ${reqRwa.numeric - istRwa} RWA-Einheit(en) nach Konzept nachrüsten bzw. Konzept fortgeschrieben abstimmen.`,
      })
      summaryBad.push(`RWA unter Soll (${istRwa} statt ${reqRwa.numeric})`)
    } else {
      summaryGood.push(`RWA-Soll erreicht oder überschritten (${istRwa} ≥ ${reqRwa.numeric}).`)
      findings.push({
        id: 'cmp-rwa-ok',
        title: 'RWA-Mengenabgleich',
        severity: 'ok',
        location: hall,
        source: 'konzept',
        detail: `Konzept ${reqRwa.numeric} · Ist ${istRwa}.`,
      })
    }
  }

  // Außentore / Brandschutztüren — getrennt von RWA, nie als Wärmeabzug labeln
  const istTore = q.existing.find((i) => i.id === 'ist-tore')
  if (istTore?.numeric != null) {
    findings.push({
      id: 'cmp-tore',
      title: `Außentore im Grundriss: ${istTore.numeric}`,
      severity: 'hinweis',
      location: `${hall} · EG`,
      source: 'konzept',
      detail:
        `${istTore.value}. Tore bzw. Brandschutztore dienen der Abschnittsbildung / Erschließung — nicht als RWA oder Wärmeabzugsflächen zählen.`,
      measure: 'Brandschutztore und -türen gegen Konzept-Abschottung prüfen (separat von RWA).',
    })
  }

  const reqBst = q.required.find((i) => i.id === 'req-brandschutztuer')
  const istBsv = q.existing.find((i) => i.id === 'ist-bsv')
  if (reqBst || istBsv) {
    findings.push({
      id: 'cmp-brandschutztuer',
      title: 'Brandschutztüren / -verglasung (separat)',
      severity: 'hinweis',
      location: hall,
      source: 'konzept',
      detail:
        (reqBst ? `Konzept: ${reqBst.value}. ` : '') +
        (istBsv ? `Plan OG: ${istBsv.value}. ` : '') +
        'Nicht mit RWA-Stückzahlen vermischen.',
    })
  }

  // Feuerlöscher-Bedarf aus Konzept (ohne ASR — ASR erst mit Video)
  if (q.extinguisherByArea) {
    const a = q.extinguisherByArea
    summaryGood.push(
      `Konzeptbedarf Feuerlöscher: Halle ca. ${a.halleDevices}, Büro ca. ${a.bueroDevices}` +
        (a.einbauDevices ? `, Einbau ca. ${a.einbauDevices}` : '') +
        '.',
    )
    findings.push({
      id: 'cmp-feuerloescher-konzept',
      title: 'Feuerlöscher-Bedarf laut Konzept',
      severity: 'ok',
      location: hall,
      source: 'konzept',
      detail:
        `Halle ${a.halleLe} LE → ca. ${a.halleDevices} Geräte; Büro ${a.bueroLe} LE → ca. ${a.bueroDevices} Geräte` +
        (a.einbauLe ? `; Einbau ${a.einbauLe} LE → ca. ${a.einbauDevices}` : '') +
        '. ASR A2.2 gegen sichtbare Ist-Löscher folgt erst mit Begehungsvideo.',
    })
  }

  const wh = q.required.find((i) => i.id === 'req-wandhydrant')
  if (wh?.numeric === 0) {
    findings.push({
      id: 'cmp-wh',
      title: 'Wandhydranten laut Konzept nicht erforderlich',
      severity: 'ok',
      location: hall,
      source: 'konzept',
      detail: wh.detail || wh.source,
    })
  }

  const bsv = q.existing.find((i) => i.id === 'ist-bsv')
  if (bsv) {
    summaryGood.push(`Brandschutzverglasung im OG-Plan erkannt (${bsv.value}).`)
  }

  findings.push({
    id: 'meta-sources',
    title: 'Quellenkennzeichnung',
    severity: 'ok',
    location: loaded.manifest.desktopPath,
    source: 'konzept',
    detail:
      'Mengen mit Badge OCR / Dokumenttext / Heuristik. Konzept-PDF ist scan-basiert (OCR); Pläne liefern CAD-Text; Abnahme per OCR.',
  })

  const issues = findings.filter((f) => f.severity !== 'ok')
  const measures = issues.map((f) => f.measure).filter((m): m is string => Boolean(m))
  const kritisch = issues.filter((f) => f.severity === 'kritisch').length

  return {
    status: kritisch > 0 ? 'maengel' : issues.length ? 'maengel' : 'alles_erfuellt',
    scoreLabel: kritisch > 0 ? `${kritisch} kritische Abweichung(en)` : `${issues.length} Hinweise`,
    analyzedAt,
    normsChecked,
    summaryGood: summaryGood.length ? summaryGood : ['Mengen aus dem Ordner gelesen.'],
    summaryBad: summaryBad.length ? summaryBad : issues.map((f) => f.title),
    measures,
    findings,
  }
}

export function folderFileMetaLabel(loaded: LoadedFolder): string {
  return `${loaded.fileNames.length} Dateien · ${formatFileSize(18 * 1024 * 1024)}`
}

/**
 * ASR A2.2 erst mit Video: Demo erkennt sichtbare Ist-Löscher und prüft Laufwege.
 * visibleCount = in der Demo im Video gezählte Feuerlöscher.
 */
export function appendAsrVideoFindings(
  result: AnalysisResult,
  quantities: QuantitySnapshot | null,
  hall: string,
  videoFileName: string,
  visibleExtinguishers: number,
): AnalysisResult {
  const walk = quantities?.asrMaxWalkM ?? 20
  const needHalle = quantities?.extinguisherByArea?.halleDevices ?? null
  const findings = [...result.findings]
  const summaryGood = [...result.summaryGood]
  const summaryBad = [...result.summaryBad]
  const measures = [...result.measures]

  findings.push({
    id: 'video-konzept-lage',
    title: 'Video: Aufstellorte passen zum Konzeptvorschlag',
    severity: 'ok',
    location: hall,
    source: 'video',
    detail: `Im Video (${videoFileName}) entsprechen die sichtbaren Aufstellorte dem exemplarischen Konzeptvorschlag.`,
  })
  summaryGood.push('Video-Lage der Feuerlöscher passt zum Konzeptvorschlag.')

  findings.push({
    id: 'video-ist-count',
    title: `Im Video sichtbare Feuerlöscher: ${visibleExtinguishers}`,
    severity: 'hinweis',
    location: hall,
    source: 'video',
    detail: 'Demo-Erkennung der vorhandenen Löscher im Begehungsvideo (Heuristik).',
  })

  const shortfall =
    needHalle != null ? Math.max(0, needHalle - visibleExtinguishers) : visibleExtinguishers < 4

  if (shortfall) {
    findings.push({
      id: 'asr-a22-nach-video',
      title: 'ASR A2.2: Laufwege / Erreichbarkeit',
      severity: 'kritisch',
      location: hall,
      source: 'norm',
      detail:
        `Gegen die im Video sichtbaren Feuerlöscher (${visibleExtinguishers}) und den Konzeptbedarf` +
        (needHalle != null ? ` (Halle ca. ${needHalle})` : '') +
        ` greift ASR A2.2: max. ${walk} m zum nächsten Gerät. Die Erreichbarkeit ist nicht eingehalten.`,
      measure:
        'Laut ASR A2.2 müssen noch Feuerlöscher nachinstalliert werden, sodass von jeder Stelle der nächste Löscher nach höchstens 20 m erreichbar ist.',
    })
    summaryBad.push('ASR A2.2: Nachinstallation von Feuerlöschern nötig')
    measures.push(
      'Laut ASR A2.2 müssen noch Feuerlöscher nachinstalliert werden, sodass von jeder Stelle der nächste Löscher nach höchstens 20 m erreichbar ist.',
    )
  }

  const issues = findings.filter((f) => f.severity !== 'ok')
  const kritisch = issues.filter((f) => f.severity === 'kritisch').length
  return {
    ...result,
    findings,
    summaryGood,
    summaryBad,
    measures: [...new Set(measures)],
    status: kritisch > 0 || issues.length ? 'maengel' : 'alles_erfuellt',
    scoreLabel: kritisch > 0 ? `${kritisch} kritische Abweichung(en)` : `${issues.length} Hinweise`,
  }
}
