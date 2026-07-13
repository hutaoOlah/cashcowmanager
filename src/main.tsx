import { StrictMode } from 'react'
import ReactDOM from 'react-dom/client'

// Polyfill for Object.hasOwn
// @ts-ignore
if (!Object.hasOwn) {
  Object.defineProperty(Object, 'hasOwn', {
    value: function (object: any, property: any) {
      if (object == null) {
        throw new TypeError('Cannot convert undefined or null to object')
      }
      return Object.prototype.hasOwnProperty.call(Object(object), property)
    },
    configurable: true,
    enumerable: false,
    writable: true,
  })
}

import { RouterProvider, createRouter } from '@tanstack/react-router'
import { queryClient } from './queryClient'
import ReactQueryProvider from '@/provider/ReactQueryProvider'

// Import the generated route tree
import { routeTree } from './routeTree.gen'

import './styles.css'
import './extensions'
import './common/theme.css'
import 'nprogress/nprogress.css'

import EventEmitter from 'events';
import reportWebVitals from './reportWebVitals'
import NProgress from 'nprogress'
import OGPageLoading from './components/OG/OGLoading/pageLoading'
import { initAppLifecycle } from './common/appLifecycle'

if (import.meta.env.PROD) {
  const noop = () => undefined
  console.log = noop
  console.debug = noop
  console.info = noop
}


NProgress.configure({
  easing: 'ease',
  speed: 500,
  showSpinner: false,
  trickleSpeed: 200,
  minimum: 0.08,
})

window.eventEmitter = new EventEmitter()

// Create a new router instance
const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: 'intent',
  scrollRestoration: true,
  defaultStructuralSharing: true,
  defaultPreloadStaleTime: 0,
  defaultPendingComponent: () => <OGPageLoading />,

})

initAppLifecycle({ queryClient })


// Register the router instance for type safety
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

// Render the app
const rootElement = document.getElementById('app')
if (rootElement && !rootElement.innerHTML) {
  const root = ReactDOM.createRoot(rootElement)
  root.render(
    <StrictMode>
      <ReactQueryProvider>
        <RouterProvider router={router} />
      </ReactQueryProvider>
    </StrictMode>,
  )
}

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals()
