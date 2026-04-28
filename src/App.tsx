import { HashRouter, Routes, Route } from 'react-router-dom'
import MainLayout from './components/layout/MainLayout'
import HeroImagePage from './pages/HeroImagePage'
import BgRemoverPage from './pages/BgRemoverPage'
import DetailImagePage from './pages/DetailImagePage'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HeroImagePage />} />
          <Route path="bg" element={<BgRemoverPage />} />
          <Route path="detail" element={<DetailImagePage />} />
        </Route>
      </Routes>
    </HashRouter>
  )
}
