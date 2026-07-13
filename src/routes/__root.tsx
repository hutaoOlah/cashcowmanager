import { Outlet, createRootRoute } from '@tanstack/react-router'
import AppKitProvider from '@/provider/AppKitProvider'
import { Suspense } from 'react'
import OGPageLoading from '@/components/OG/OGLoading/pageLoading'

export const Route = createRootRoute({
  component: () => {
    return (
      <Suspense fallback={<OGPageLoading />}>
        <AppKitProvider>
          <div className="flex flex-col relative">
            <Outlet />
          </div>
        </AppKitProvider>
      </Suspense>
    )
  },
})
