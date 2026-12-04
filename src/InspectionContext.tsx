import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  appendAsrVideoFindings,
  areaFromFolder,
  buildFolderAnalysis,
  conceptFromFolder,
  type LoadedFolder,
  vignettenFromFolder,
} from './folderPackage'
import {
  buildMockResult,
  defaultArea,
  defaultConcept,
  emptyVignettes,
} from './mockAnalysis'
import type { QuantitySnapshot } from './quantityExtract'
import type {
  AnalysisResult,
  AreaData,
  ConceptData,
  DemoScenario,
  FolderSession,
  VignetteEntry,
} from './types'

type InspectionContextValue = {
  concept: ConceptData
  setConcept: (next: ConceptData) => void
  area: AreaData
  setArea: (next: AreaData) => void
  vignetten: VignetteEntry[]
  setVignetten: (next: VignetteEntry[]) => void
  updateVignette: (kind: VignetteEntry['kind'], patch: Partial<VignetteEntry>) => void
  scenario: DemoScenario
  setScenario: (next: DemoScenario) => void
  folder: FolderSession | null
  folderPayload: LoadedFolder | null
  quantities: QuantitySnapshot | null
  applyFolder: (loaded: LoadedFolder) => void
  result: AnalysisResult | null
  runAnalysis: () => AnalysisResult
  resetAll: () => void
}

const InspectionContext = createContext<InspectionContextValue | null>(null)

export function InspectionProvider({ children }: { children: ReactNode }) {
  const [concept, setConcept] = useState<ConceptData>(defaultConcept)
  const [area, setArea] = useState<AreaData>(defaultArea)
  const [vignetten, setVignetten] = useState<VignetteEntry[]>(emptyVignettes)
  const [scenario, setScenario] = useState<DemoScenario>('maengel')
  const [folder, setFolder] = useState<FolderSession | null>(null)
  const [folderPayload, setFolderPayload] = useState<LoadedFolder | null>(null)
  const [quantities, setQuantities] = useState<QuantitySnapshot | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const updateVignette = useCallback(
    (kind: VignetteEntry['kind'], patch: Partial<VignetteEntry>) => {
      setVignetten((prev) => prev.map((v) => (v.kind === kind ? { ...v, ...patch } : v)))
    },
    [],
  )

  const applyFolder = useCallback((loaded: LoadedFolder) => {
    setFolderPayload(loaded)
    setQuantities(loaded.quantities)
    setFolder({
      label: loaded.manifest.label,
      desktopPath: loaded.manifest.desktopPath,
      fileNames: loaded.fileNames,
      source: loaded.source,
    })
    setConcept(conceptFromFolder(loaded))
    const areaNext = areaFromFolder(loaded)
    if (loaded.manifest.files.planOg) {
      areaNext.planSecondary = {
        fileName: `${loaded.manifest.areaName} Plan — ${loaded.manifest.files.planOg}`,
        sizeLabel: 'PDF',
        kind: 'pdf',
        previewUrl: loaded.manifest.files.previewOg
          ? `/Brandklar/${loaded.manifest.files.previewOg}`
          : undefined,
      }
    }
    areaNext.abnahmeLabel = loaded.manifest.files.abnahmePdf || null
    setArea(areaNext)
    setVignetten(vignettenFromFolder(loaded))
    setScenario('maengel')
    setResult(null)
  }, [])

  const runAnalysis = useCallback(() => {
    let next = folderPayload
      ? buildFolderAnalysis(folderPayload)
      : buildMockResult(concept, area, vignetten, scenario, quantities)

    const videoReady = area.videoKind === 'upload' || area.videoKind === 'demo'
    if (videoReady && area.video) {
      // Demo: wenige sichtbare Ist-Löscher im Video → ASR gegen Konzeptbedarf
      const visible = scenario === 'alles_ok' ? 12 : 3
      next = appendAsrVideoFindings(
        next,
        quantities ?? folderPayload?.quantities ?? null,
        area.name || 'Bereich',
        area.video.fileName,
        visible,
      )
    }

    setResult(next)
    return next
  }, [folderPayload, concept, area, vignetten, scenario, quantities])

  const resetAll = useCallback(() => {
    setConcept(defaultConcept())
    setArea(defaultArea())
    setVignetten(emptyVignettes())
    setScenario('maengel')
    setFolder(null)
    setFolderPayload(null)
    setQuantities(null)
    setResult(null)
  }, [])

  const value = useMemo<InspectionContextValue>(
    () => ({
      concept,
      setConcept,
      area,
      setArea,
      vignetten,
      setVignetten,
      updateVignette,
      scenario,
      setScenario,
      folder,
      folderPayload,
      quantities,
      applyFolder,
      result,
      runAnalysis,
      resetAll,
    }),
    [
      concept,
      area,
      vignetten,
      updateVignette,
      scenario,
      folder,
      folderPayload,
      quantities,
      applyFolder,
      result,
      runAnalysis,
      resetAll,
    ],
  )

  return (
    <InspectionContext.Provider value={value}>{children}</InspectionContext.Provider>
  )
}

export function useInspection() {
  const ctx = useContext(InspectionContext)
  if (!ctx) throw new Error('useInspection außerhalb des Providers')
  return ctx
}
