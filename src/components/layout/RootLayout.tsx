import { Outlet, ScrollRestoration, useNavigation } from 'react-router-dom'
import { useEffect } from 'react'

import Footer from './Footer'
import Navbar from './Navbar'
import SkipToContent from './SkipToContent'
import RouteSeo from '../seo/RouteSeo'
import { cn } from '../../lib/cn'
import { clearAssetRecoveryMarker } from '../../lib/assetRecovery'

export default function RootLayout() {
  const navigation = useNavigation()
  const isBusy = navigation.state !== 'idle'

  useEffect(() => {
    clearAssetRecoveryMarker()
  }, [])

  return (
    <div className="min-h-dvh">
      <RouteSeo />
      <SkipToContent />
      <Navbar />
      <div
        className={cn(
          'fixed inset-x-0 top-16 z-50 h-0.5 bg-brand-600 transition-opacity motion-reduce:transition-none',
          isBusy ? 'opacity-100' : 'opacity-0',
        )}
        aria-hidden="true"
      />
      <div className="sr-only" role="status" aria-live="polite">
        {isBusy ? 'Loading…' : ''}
      </div>
      <main id="main-content" className="min-h-[70dvh]">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  )
}
