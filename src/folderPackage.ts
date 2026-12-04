import {
  checklistHints,
  findingAsrNachVideo,
  findingBrandschutztuer,
  findingFeuerloescherBedarf,
  findingMetaQuellen,
  findingRwaGap,
  findingToreHinweis,
  findingVideoPasst,
  normsFromKnowledge,
  toAnalysisFindings,
} from './knowledge'
import type { AnalysisResult, AreaData, ConceptData, VignetteEntry } from './types'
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

/** Mengenvergleich + eingebettetes Brandschutz-Regelwissen (ohne ASR-Video) */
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

  const expert = []
  const summaryGood: string[] = []
  const summaryBad: string[] = []

  const reqRwa = q.required.find((i) => i.id === 'req-rwa')
  const istRwaPlan = q.existing.find((i) => i.id === 'ist-rwa-plan')
  const istRwaAb = q.existing.find((i) => i.id === 'ist-rwa-abnahme')
  const istRwa = istRwaAb?.numeric ?? istRwaPlan?.numeric ?? null

  if (reqRwa?.numeric != null && istRwa != null) {
    if (istRwa < reqRwa.numeric) {
      expert.push(
        findingRwaGap(
          hall,
          reqRwa.numeric,
          istRwa,
          `Dokument/OCR: Konzept ${reqRwa.numeric}` +
            (reqRwa.detail ? ` (${reqRwa.detail})` : '') +
            `; Ist ${istRwa} (Plan: ${istRwaPlan?.value ?? '—'}, Abnahme: ${istRwaAb?.value ?? '—'}).`,
        ),
      )
      summaryBad.push(`RWA unter Soll (${istRwa} statt ${reqRwa.numeric})`)
    } else {
      summaryGood.push(`RWA-Soll erreicht oder überschritten (${istRwa} ≥ ${reqRwa.numeric}).`)
    }
  }

  const istTore = q.existing.find((i) => i.id === 'ist-tore')
  if (istTore?.numeric != null) {
    expert.push(findingToreHinweis(`${hall} · EG`, istTore.value))
  }

  const reqBst = q.required.find((i) => i.id === 'req-brandschutztuer')
  const istBsv = q.existing.find((i) => i.id === 'ist-bsv')
  if (reqBst || istBsv) {
    expert.push(
      findingBrandschutztuer(
        hall,
        (reqBst ? `Konzept: ${reqBst.value}. ` : '') +
          (istBsv ? `Plan OG: ${istBsv.value}. ` : ''),
      ),
    )
  }

  if (q.extinguisherByArea) {
    const a = q.extinguisherByArea
    summaryGood.push(
      `Konzeptbedarf Feuerlöscher: Halle ca. ${a.halleDevices}, Büro ca. ${a.bueroDevices}` +
        (a.einbauDevices ? `, Einbau ca. ${a.einbauDevices}` : '') +
        '.',
    )
    expert.push(
      findingFeuerloescherBedarf(
        hall,
        `Halle ${a.halleLe} LE → ca. ${a.halleDevices}; Büro ${a.bueroLe} LE → ca. ${a.bueroDevices}` +
          (a.einbauLe ? `; Einbau ${a.einbauLe} LE → ca. ${a.einbauDevices}` : '') +
          '. ASR-Laufwegprüfung erst mit Begehungsvideo.',
      ),
    )
  }

  const wh = q.required.find((i) => i.id === 'req-wandhydrant')
  if (wh?.numeric === 0) {
    expert.push({
      id: 'cmp-wh',
      title: 'Wandhydranten laut Konzept nicht erforderlich',
      severity: 'ok' as const,
      location: hall,
      detail: wh.detail || wh.source,
      source: 'konzept' as const,
      evidence: 'ocr' as const,
      normRefs: ['Objektkonzept'],
    })
  }

  expert.push(...checklistHints(q, false))
  expert.push(findingMetaQuellen())

  const findings = toAnalysisFindings(expert)
  const issues = findings.filter((f) => f.severity !== 'ok')
  const measures = issues.map((f) => f.measure).filter((m): m is string => Boolean(m))
  const kritisch = issues.filter((f) => f.severity === 'kritisch').length

  return {
    status: kritisch > 0 || issues.length ? 'maengel' : 'alles_erfuellt',
    scoreLabel: kritisch > 0 ? `${kritisch} kritische Abweichung(en)` : `${issues.length} Hinweise`,
    analyzedAt,
    normsChecked: [...new Set([...normsFromKnowledge(), 'Objektkonzept'])],
    summaryGood: summaryGood.length ? summaryGood : ['Ordner mit Regelwissen ausgewertet.'],
    summaryBad: summaryBad.length ? summaryBad : issues.map((f) => f.title),
    measures,
    findings,
  }
}

export function folderFileMetaLabel(loaded: LoadedFolder): string {
  return `${loaded.fileNames.length} Dateien · ${formatFileSize(18 * 1024 * 1024)}`
}

/**
 * ASR A2.2 erst mit Video — Findings über Regelwissen-Engine.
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
  const summaryGood = [...result.summaryGood]
  const summaryBad = [...result.summaryBad]

  const extra = [
    findingVideoPasst(hall, videoFileName),
    {
      id: 'video-ist-count',
      title: `Im Video sichtbare Feuerlöscher: ${visibleExtinguishers}`,
      severity: 'hinweis' as const,
      location: hall,
      detail: 'Demo-Erkennung der vorhandenen Löscher (Heuristik, kein Messprotokoll).',
      source: 'video' as const,
      evidence: 'heuristik' as const,
      normRefs: ['Begehungspraxis'],
    },
    ...checklistHints(quantities, true),
  ]

  const shortfall =
    needHalle != null ? Math.max(0, needHalle - visibleExtinguishers) : visibleExtinguishers < 4
  if (shortfall) {
    extra.push(findingAsrNachVideo(hall, visibleExtinguishers, needHalle, walk, videoFileName))
    summaryBad.push('ASR A2.2: Nachinstallation von Feuerlöschern nötig')
  }
  summaryGood.push('Video-Lage der Feuerlöscher passt zum Konzeptvorschlag.')

  const findings = [...result.findings, ...toAnalysisFindings(extra)]
  const issues = findings.filter((f) => f.severity !== 'ok')
  const measures = issues.map((f) => f.measure).filter((m): m is string => Boolean(m))
  const kritisch = issues.filter((f) => f.severity === 'kritisch').length
  return {
    ...result,
    findings,
    summaryGood,
    summaryBad,
    measures: [...new Set(measures)],
    status: kritisch > 0 || issues.length ? 'maengel' : 'alles_erfuellt',
    scoreLabel: kritisch > 0 ? `${kritisch} kritische Abweichung(en)` : `${issues.length} Hinweise`,
    normsChecked: [...new Set([...result.normsChecked, ...normsFromKnowledge()])],
  }
}
