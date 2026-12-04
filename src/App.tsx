import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { InspectionProvider } from './InspectionContext'
import { AnalyzingPage } from './pages/AnalyzingPage'
import { ConceptPage } from './pages/ConceptPage'
import { HomePage } from './pages/HomePage'
import { ReportPage } from './pages/ReportPage'
import { VideoPage } from './pages/VideoPage'

export default function App() {
  return (
    <InspectionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/konzept" element={<ConceptPage />} />
          <Route path="/video" element={<VideoPage />} />
          <Route path="/analyse" element={<AnalyzingPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </InspectionProvider>
  )
}
