import React, { Suspense } from 'react'
import RootWrap from '@/components/layout/root-layout'
import VendorPublicPortfolio from './components/VendorPublicPortfolio'

// Force dynamic rendering for this page
export const dynamic = 'force-dynamic'

const PortfolioContent = () => {
  return <VendorPublicPortfolio />
}

const page = () => {
  return (
    <RootWrap>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-lg">Loading portfolio...</div>
        </div>
      }>
        <PortfolioContent />
      </Suspense>
    </RootWrap>
  )
}

export default page