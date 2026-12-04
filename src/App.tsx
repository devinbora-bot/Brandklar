import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { InspectionProvider } from './InspectionContext'
import { hydrateFeedFromStorage } from './knowledge/feed'
import { AnalyzingPage } from './pages/AnalyzingPage'
import { AreaPage } from './pages/AreaPage'
import { ChatPage } from './pages/ChatPage'
import { ConceptPage } from './pages/ConceptPage'
import { HomePage } from './pages/HomePage'
import { ReportPage } from './pages/ReportPage'
import { VignettenPage } from './pages/VignettenPage'
import { WissenPage } from './pages/WissenPage'

hydrateFeedFromStorage()

export default function App() {
  return (
    <InspectionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/wissen" element={<WissenPage />} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/konzept" element={<ConceptPage />} />
          <Route path="/bereich" element={<AreaPage />} />
          <Route path="/video" element={<Navigate to="/bereich" replace />} />
          <Route path="/vignetten" element={<VignettenPage />} />
          <Route path="/analyse" element={<AnalyzingPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </InspectionProvider>
  )
}
