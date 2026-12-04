import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { buildMockResult, defaultConcept } from './mockAnalysis'
import type { AnalysisResult, ConceptData, VideoMeta } from './types'

type InspectionContextValue = {
  concept: ConceptData
  setConcept: (next: ConceptData) => void
  video: VideoMeta | null
  setVideo: (next: VideoMeta | null) => void
  result: AnalysisResult | null
  runAnalysis: () => AnalysisResult
  resetAll: () => void
}

const InspectionContext = createContext<InspectionContextValue | null>(null)

export function InspectionProvider({ children }: { children: ReactNode }) {
  const [concept, setConcept] = useState<ConceptData>(defaultConcept)
  const [video, setVideo] = useState<VideoMeta | null>(null)
  const [result, setResult] = useState<AnalysisResult | null>(null)

  const runAnalysis = useCallback(() => {
    const v =
      video ??
      ({
        fileName: 'begehung.mp4',
        sizeLabel: '42 MB',
        durationHint: 'ca. 2:40 Min.',
      } satisfies VideoMeta)
    const next = buildMockResult(concept, v)
    setResult(next)
    return next
  }, [concept, video])

  const resetAll = useCallback(() => {
    setConcept(defaultConcept())
    setVideo(null)
    setResult(null)
  }, [])

  const value = useMemo<InspectionContextValue>(
    () => ({
      concept,
      setConcept,
      video,
      setVideo,
      result,
      runAnalysis,
      resetAll,
    }),
    [concept, video, result, runAnalysis, resetAll],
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
