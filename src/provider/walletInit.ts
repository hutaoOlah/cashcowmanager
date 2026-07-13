// web3/initAppKit.ts
import { createAppKit } from "@reown/appkit/react"
import { PROJECT_NAME } from "@/common/define"
import { WagmiAdapter } from '@reown/appkit-adapter-wagmi'
import { bsc_net } from '@/walletContract/customChain'
import { injected } from 'wagmi/connectors'
import UXUY_ICON from '@/assets/svg/components/UXUY.svg'

let initialized = false

// https://cloud.reown.com
export const projectId = "9078740d6d146dfcd448b4175a5482d8"


const metadata = {
  name: PROJECT_NAME,
  description: PROJECT_NAME,
  url: "https://cashcow.globals",
  icons: []
}

export const networks = [bsc_net] as [any, ...any[]]

/**
 * UXUY 连接器：连接行为与 "Browser Wallet"(注入式 window.ethereum) 完全一致，
 * 但通过覆盖 wagmi connector 的 type，使 AppKit 将其识别为 EXTERNAL 类型，
 * 从而可以使用自定义图标，并在钱包列表中独立排序（不与 Browser Wallet 归为一组）。
 */
const uxuyConnector = (() => {
  const base = injected({
    target: {
      id: 'uxuy',
      name: 'UXUY',
      icon: UXUY_ICON,
      provider: (window?: any) => window?.ethereum,
    },
    shimDisconnect: true,
  })
  return ((config: any) => {
    const connector = base(config)
    // 非 'injected' 的 type 会被 AppKit 归类为 EXTERNAL，便于单独排序
    ;(connector as any).type = 'uxuy'
    return connector
  }) as typeof base
})()

export const wagmiAdapter = new WagmiAdapter({
  networks,
  projectId,
  connectors: [uxuyConnector],
})

export function ensureAppKit() {
  if (!initialized) {    
    createAppKit({
      adapters: [wagmiAdapter],
      networks,
      projectId,
      metadata,
      features: {
        analytics: false,
        connectMethodsOrder: ["wallet"],
        // 钱包排序：WalletConnect -> UXUY(external) -> Binance/OKX(featured) -> Browser Wallet(injected)
        connectorTypeOrder: ["walletConnect", "external", "featured", "injected"],
        email: false,
        socials: false,
        onramp: false,
        swaps: false,
      },
      themeVariables: {
        "--w3m-font-family": "FontRegular, sans-serif"
      },
      // https://docs.reown.com/cloud/wallets/wallet-list
      featuredWalletIds: [
        "8a0ee50d1f22f6651afcae7eb4253e52a3310b90af5daef78a8c4929a9bb99d4", // binance
        "971e689d0a5be527bac79629b4ee9b925e82208e5168b733496a09c0faed0709", // okx
      ],
    })
    initialized = true
  }
}
