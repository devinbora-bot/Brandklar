import type { AnalysisResult, AreaData, ConceptData, Finding, VignetteEntry } from './types'
import { demoVignettes, formatFileSize } from './mockAnalysis'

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
}

const BASE = '/Brandklar'

async function fetchText(rel: string): Promise<string> {
  const res = await fetch(`${BASE}/${rel.split('/').map(encodeURIComponent).join('/')}`)
  if (!res.ok) throw new Error(`Text nicht ladbar: ${rel}`)
  return res.text()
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
  return {
    manifest,
    texts: { konzept, planEg, planOg, abnahme },
    source: 'desktop-bundle',
    fileNames: [
      manifest.files.konzeptPdf,
      manifest.files.planEg,
      manifest.files.planOg,
      manifest.files.abnahmePdf,
    ],
  }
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

  // Optional: Textnebenprodukte im Ordner
  async function readNamed(...parts: string[]) {
    for (const p of parts) {
      const f = byName.get(p)
      if (f) return f.text()
    }
    return ''
  }

  const konzeptTxt =
    (await readNamed(
      ...names.filter((n) => /brandschutzkonzept/i.test(n) && n.endsWith('.txt')),
    )) ||
    `Quelle: ${konzeptFile.name} (PDF). Demo-KI nutzt Dateiname und Begleittexte.`
  const egTxt =
    (await readNamed(...names.filter((n) => /erdgeschoss/i.test(n) && n.endsWith('.txt')))) ||
    `Plan: ${egFile.name}`
  const ogTxt =
    (await readNamed(...names.filter((n) => /obergeschoss/i.test(n) && n.endsWith('.txt')))) ||
    (ogFile ? `Plan: ${ogFile.name}` : '')
  const abTxt =
    (await readNamed(...names.filter((n) => /abnahme/i.test(n) && n.endsWith('.txt')))) ||
    (abnahmeFile ? `Abnahme: ${abnahmeFile.name}` : '')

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

  return {
    manifest,
    texts: { konzept: konzeptTxt, planEg: egTxt, planOg: ogTxt, abnahme: abTxt },
    source: 'verzeichnis',
    fileNames: names.filter((n) => !n.startsWith('._')),
  }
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
    video: {
      fileName: `${loaded.manifest.areaName} Video — Begehung (Demo aus Plänen/Abnahme)`,
      sizeLabel: 'Demo',
      kind: 'video',
    },
  }
}

export function vignettenFromFolder(loaded: LoadedFolder): VignetteEntry[] {
  // Abnahme Nov 2025 → RWA frisch; übrige Demo-aktuell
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

function has(text: string, re: RegExp) {
  return re.test(text)
}

/** Demo-KI: liest Ordnertexte und erzeugt Report (keine Spoiler außerhalb der App). */
export function buildFolderAnalysis(loaded: LoadedFolder): AnalysisResult {
  const { konzept, planEg, planOg, abnahme } = loaded.texts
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
    'ASR A2.2 — Löschmittel',
    'DIN ISO 7010 — Kennzeichnung',
  ]

  const findings: Finding[] = []
  const summaryGood: string[] = []
  const summaryBad: string[] = []

  const konzeptNeubau = has(konzept, /Neubau einer Fertigungshalle/i)
  const konzeptStand2023 = has(konzept, /19\.07\.2023|Stand 19\.07\.2023|21\.?12\.?2023|21122023/i)
  const plan2025 = has(loaded.manifest.files.planEg, /250731/) || has(planEg, /2025/)
  const abnahme2025 = has(abnahme, /17\.11\.2025|2025/)

  // Kerndifferenz: genehmigtes Konzept vs. aktueller Hallenstand (neu errichtet / neuer Ausführungsstand)
  if (konzeptNeubau && (plan2025 || abnahme2025)) {
    findings.push({
      id: 'folder-stand',
      title: 'Aktueller Hallenstand weicht vom Konzeptstand ab',
      severity: 'kritisch',
      location: hall,
      source: 'konzept',
      detail:
        `Das hinterlegte Brandschutzkonzept (${loaded.manifest.files.konzeptPdf}) beschreibt den genehmigten Neubau-Stand. ` +
        `Im Ordner liegen aktuelle Pläne (${loaded.manifest.files.planEg}` +
        (loaded.manifest.files.planOg ? `, ${loaded.manifest.files.planOg}` : '') +
        `) und Abnahmeunterlagen (${loaded.manifest.files.abnahmePdf || 'Abnahme'}) mit neuerem Ausführungsdatum. ` +
        `Die Demo-Auswertung stuft den Ist-Zustand der Halle als neueren Bau-/Ausführungsstand ein und meldet Abgleichbedarf zum Konzept.`,
      measure:
        'Brandschutzkonzept und Konzeptpläne mit dem aktuellen Ist-Stand (EG/OG-Pläne + Abnahmen) abgleichen und bei Bedarf fortgeschrieben / neu vorlegen.',
    })
    summaryBad.push('Konzeptstand und aktuelle Hallenausführung (Pläne/Abnahme) nicht deckungsgleich')
  }

  // Einbau / OG
  const konzeptEinbau = has(konzept, /Einbau/)
  const ogHasBuero = has(planOg, /Büro|Aufenthalt/i)
  if (konzeptEinbau && ogHasBuero) {
    summaryGood.push('Obergeschoss/Einbau mit Büro-/Aufenthaltsnutzung in den Plänen erkennbar — entspricht der Konzeptrichtung.')
    findings.push({
      id: 'folder-einbau-ok',
      title: 'Einbau / OG-Nutzung erkennbar',
      severity: 'ok',
      location: `${hall} · Obergeschoss`,
      source: 'konzept',
      detail:
        'Im Konzept ist ein Einbau oberhalb des EG vorgesehen; der OG-Plan zeigt Aufenthalt/Büro. Flächen und Fluchtwege im Detail weiter prüfen.',
    })
  }

  // Lagerflächen aus EG-Plan
  if (has(planEg, /Material-Lager|Behälter-Lager|Produktion/i)) {
    findings.push({
      id: 'folder-nutzung',
      title: 'Nutzungszonen EG aus Plan gelesen',
      severity: 'hinweis',
      location: `${hall} · Erdgeschoss`,
      source: 'norm',
      detail:
        'Der EG-Plan weist Produktions-, Lager- und Nebenflächen aus. Gegen Brandabschnitts- und Lagergrenzen im Konzept gegenprüfen (MIndBauRL).',
      measure: 'Lagerhöhen und Brandabschnittsflächen vor Ort mit Konzeptwerten vergleichen und dokumentieren.',
    })
  }

  // RWA Abnahme
  if (has(abnahme, /RWA|RwA|Lüftungsklp|Abnahmebescheinigung/i)) {
    summaryGood.push('Abnahmeunterlagen zu RWA-/Lichtkuppel-Montage im Ordner vorhanden.')
    findings.push({
      id: 'folder-rwa',
      title: 'RWA-Abnahme hinterlegt',
      severity: 'ok',
      location: hall,
      source: 'vignette',
      detail:
        `Abnahmedokument (${loaded.manifest.files.abnahmePdf || 'Abnahme'}) enthält Montage-/Abnahmehinweise zu RWA-Komponenten. ` +
        'Funktionsprüfung und Fristen weiter im Blick behalten.',
    })
  } else {
    findings.push({
      id: 'folder-rwa-miss',
      title: 'Keine klare RWA-Abnahme erkannt',
      severity: 'hinweis',
      location: hall,
      source: 'vignette',
      detail: 'Im Ordner konnte keine eindeutige RWA-Abnahme gelesen werden.',
      measure: 'Aktuelle RWA-Abnahme bzw. Prüfprotokoll nachreichen.',
    })
    summaryBad.push('RWA-Nachweis unklar')
  }

  // Zweite Planebene verknüpft
  if (loaded.manifest.files.planEg && loaded.manifest.files.planOg) {
    summaryGood.push(
      `Pläne verknüpft: „${loaded.manifest.areaName} Plan“ EG + OG mit Konzept und Abnahme im selben Ordner.`,
    )
  }

  if (konzeptStand2023) {
    findings.push({
      id: 'folder-konzept-meta',
      title: 'Konzeptquelle erkannt',
      severity: 'ok',
      location: loaded.manifest.address || hall,
      source: 'konzept',
      detail: `Konzepttext/OCR aus „${loaded.manifest.files.konzeptPdf}“ wurde in die Analyse übernommen (Demo-KI).`,
    })
  }

  const issues = findings.filter((f) => f.severity !== 'ok')
  const measures = issues.map((f) => f.measure).filter((m): m is string => Boolean(m))
  const kritisch = issues.filter((f) => f.severity === 'kritisch').length

  return {
    status: kritisch > 0 || issues.length > 0 ? 'maengel' : 'alles_erfuellt',
    scoreLabel: kritisch > 0 ? `${kritisch} kritische Abweichung(en)` : `${issues.length} Hinweise`,
    analyzedAt,
    normsChecked,
    summaryGood:
      summaryGood.length > 0
        ? summaryGood
        : ['Ordnerdateien wurden eingelesen.'],
    summaryBad:
      summaryBad.length > 0 ? summaryBad : issues.map((f) => f.title),
    measures,
    findings,
  }
}

export function folderFileMetaLabel(loaded: LoadedFolder): string {
  return `${loaded.fileNames.length} Dateien · ${formatFileSize(
    // rough: unknown for bundle; keep short
    18 * 1024 * 1024,
  )}`
}
