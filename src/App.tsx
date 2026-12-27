import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SiteLayout } from '@/components/SiteLayout.tsx'
import { BlockCodesPage } from '@/pages/BlockCodesPage.tsx'
import { ChannelsPage } from '@/pages/ChannelsPage.tsx'
import { ConvolutionalCodesPage } from '@/pages/ConvolutionalCodesPage.tsx'
import { CryptoPage } from '@/pages/CryptoPage.tsx'
import { CyclicCodesPage } from '@/pages/CyclicCodesPage.tsx'
import { EntropyPage } from '@/pages/EntropyPage.tsx'
import { HomePage } from '@/pages/HomePage.tsx'
import { NotFoundPage } from '@/pages/NotFoundPage.tsx'
import { PracticePage } from '@/pages/PracticePage.tsx'
import { SourceCodingPage } from '@/pages/SourceCodingPage.tsx'

function ScrollOnNavigate() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash !== '') {
      document.getElementById(hash.slice(1))?.scrollIntoView()
      return
    }
    window.scrollTo({ top: 0 })
  }, [pathname, hash])
  return null
}

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        <Route path="/entropy" element={<EntropyPage />} />
        <Route path="/cryptography" element={<CryptoPage />} />
        <Route path="/source-coding" element={<SourceCodingPage />} />
        <Route path="/channels" element={<ChannelsPage />} />
        <Route path="/block-codes" element={<BlockCodesPage />} />
        <Route path="/cyclic-codes" element={<CyclicCodesPage />} />
        <Route
          path="/convolutional-codes"
          element={<ConvolutionalCodesPage />}
        />
        <Route path="/practice" element={<PracticePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:border focus:border-rule focus:bg-sheet focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <ScrollOnNavigate />
      <AppRoutes />
    </BrowserRouter>
  )
}
