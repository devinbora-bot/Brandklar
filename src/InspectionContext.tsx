import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  buildMockResult,
  defaultArea,
  defaultConcept,
  emptyVignettes,
} from './mockAnalysis'
import type {
  AnalysisResult,
  AreaData,
  ConceptData,
  DemoScenario,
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
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const updateVignette = useCallback(
    (kind: VignetteEntry['kind'], patch: Partial<VignetteEntry>) => {
      setVignetten((prev) => prev.map((v) => (v.kind === kind ? { ...v, ...patch } : v)))
    },
    [],
  )

  const runAnalysis = useCallback(() => {
    const next = buildMockResult(concept, area, vignetten, scenario)
    setResult(next)
    return next
  }, [concept, area, vignetten, scenario])

  const resetAll = useCallback(() => {
    setConcept(defaultConcept())
    setArea(defaultArea())
    setVignetten(emptyVignettes())
    setScenario('maengel')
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
