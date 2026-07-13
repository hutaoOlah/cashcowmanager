import { WagmiProvider } from 'wagmi'
import { ensureAppKit, wagmiAdapter } from './walletInit'
import { EVENT_WALLET_READY } from '@/common/define'
import { useEffect } from 'react'

export default function AppKitProvider({ children }: any) {
  ensureAppKit()

  useEffect(() => {
    window.walletReady = true
    window.eventEmitter.emit(EVENT_WALLET_READY, true)
  }, [])

  return (
    <WagmiProvider config={wagmiAdapter.wagmiConfig}>
      {children}
    </WagmiProvider>
  )
}