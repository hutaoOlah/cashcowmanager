import type { QueryClient } from '@tanstack/react-query'

let appActive = true

export function isAppActive() {
  return appActive
}

export function setAppActive(next: boolean) {
  appActive = next
}

/**
 * Best-effort "stop everything when DApp is backgrounded/closed".
 * - Can NOT cancel already-submitted on-chain txs.
 * - Prevents new writes and cancels React Query work.
 */
export function initAppLifecycle(opts: { queryClient?: QueryClient } = {}) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const setInactive = () => {
    setAppActive(false)
    // Cancel ongoing queries/mutations (will abort only if queryFn respects AbortSignal)
    opts.queryClient?.cancelQueries()
    // TanStack Query v4 doesn't expose `cancelMutations` on QueryClient.
    // Best-effort: clearing mutation cache prevents further retries from queued mutations.
    opts.queryClient?.getMutationCache?.().clear?.()
  }

  const setActive = () => {
    setAppActive(true)
  }

  // When TP / wallet WebView is closed or backgrounded, this usually fires.
  window.addEventListener('pagehide', setInactive)
  window.addEventListener('beforeunload', setInactive)

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') setInactive()
    else setActive()
  })
}


