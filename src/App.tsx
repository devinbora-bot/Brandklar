import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { InspectionProvider } from './InspectionContext'
import { AnalyzingPage } from './pages/AnalyzingPage'
import { AreaPage } from './pages/AreaPage'
import { BegehungPage } from './pages/BegehungPage'
import { ConceptPage } from './pages/ConceptPage'
import { HomePage } from './pages/HomePage'
import { KundenportalPage } from './pages/KundenportalPage'
import { Plan2DPage } from './pages/Plan2DPage'
import { GefaehrdungsbeurteilungPage } from './pages/GefaehrdungsbeurteilungPage'
import { ProtokollPage } from './pages/ProtokollPage'
import { ReportPage } from './pages/ReportPage'
import { VignettenPage } from './pages/VignettenPage'
import { WissenPage } from './pages/WissenPage'

export default function App() {
  return (
    <InspectionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/wissen" element={<WissenPage />} />
          <Route path="/konzept" element={<ConceptPage />} />
          <Route path="/bereich" element={<AreaPage />} />
          <Route path="/video" element={<Navigate to="/bereich" replace />} />
          <Route path="/vignetten" element={<VignettenPage />} />
          <Route path="/analyse" element={<AnalyzingPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/protokoll" element={<ProtokollPage />} />
          <Route path="/gefaehrdungsbeurteilung" element={<GefaehrdungsbeurteilungPage />} />
          <Route path="/kundenportal" element={<KundenportalPage />} />
          <Route path="/begehung" element={<BegehungPage />} />
          <Route path="/plan" element={<Plan2DPage />} />
          <Route path="/scan" element={<Navigate to="/begehung" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </InspectionProvider>
  )
}
