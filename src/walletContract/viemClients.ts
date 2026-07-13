import {
  createPublicClient,
  http,
  type Chain,
  type PublicClient,
  type Transport,
} from 'viem'
import { getChainId } from '@wagmi/core/actions'
import { wagmiAdapter } from '@/provider/walletInit'
import { auv_chain, bsc_net, xlayer_chain, bsc_tst_chain } from './customChain'
import { PROJECT_NAME } from '@/common/define'

/**
 * RPC selection (per chain)
 * - wallet: use window.ethereum (wallet default rpc)
 * - project: use chain.rpcUrls.default.http with http().
 */

export const SUPPORTED_CHAIN_IDS = [bsc_net.id, auv_chain.id, xlayer_chain.id, bsc_tst_chain.id] as const
export type SupportedChainId = (typeof SUPPORTED_CHAIN_IDS)[number]

const CHAINS_BY_ID: Record<number, Chain> = {
  [bsc_net.id]: bsc_net,
  [auv_chain.id]: auv_chain,
  [xlayer_chain.id]: xlayer_chain,
  [bsc_tst_chain.id]: bsc_tst_chain,
}

export function resolveViemChain(chainId: number): Chain {
  return CHAINS_BY_ID[chainId] ?? bsc_net
}

export type RpcOption = {
  id: string
  label: string
  type: 'wallet' | 'project'
  url?: string
}

const LS_KEY_LEGACY = 'rpc_id'

function lsKeyForChain(chainId: number): string {
  return `rpc_id_${chainId}`
}

function readStoredRpcId(chainId: number): string | null {
  try {
    const scoped = localStorage.getItem(lsKeyForChain(chainId))
    if (scoped) return scoped
    // Single-key `rpc_id` predates per-chain storage; copy into each supported chain once.
    if (CHAINS_BY_ID[chainId]) {
      const legacy = localStorage.getItem(LS_KEY_LEGACY)
      if (legacy) {
        localStorage.setItem(lsKeyForChain(chainId), legacy)
        return legacy
      }
    }
  } catch {
    // ignore
  }
  return null
}

const RPC_CHANGED_EVENT = 'rpc_changed'

function getResolvedChainId(): number {
  const fallbackId = SUPPORTED_CHAIN_IDS[0]
  if (typeof window === 'undefined') return fallbackId
  try {
    return Number(getChainId(wagmiAdapter.wagmiConfig))
  } catch {
    return fallbackId
  }
}

export function getRpcOptions(chainId: number = getResolvedChainId()): RpcOption[] {
  const chain = resolveViemChain(chainId)
  const projectUrls = chain.rpcUrls?.default?.http ?? []
  const projectOptions: RpcOption[] = projectUrls.map((url, idx) => ({
    id: `project-${idx}`,
    label: `RPC - ${idx + 1}`,
    type: 'project' as const,
    url,
  }))

  return [
    {
      id: 'wallet',
      label: '',
      type: 'wallet' as const,
    },
    ...projectOptions,
  ]
}

export function getSelectedRpcId(chainId: number = getResolvedChainId()): string {
  const v = readStoredRpcId(chainId)
  if (v) return v
  const options = getRpcOptions(chainId)
  return options[2]?.id ?? options[1]?.id ?? 'wallet'
}

export function setSelectedRpcId(id: string, chainId: number = getResolvedChainId()) {
  try {
    localStorage.setItem(lsKeyForChain(chainId), id)
  } catch {
    // ignore
  }
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(RPC_CHANGED_EVENT))
  }
}

export function onRpcChanged(handler: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(RPC_CHANGED_EVENT, handler)
  return () => window.removeEventListener(RPC_CHANGED_EVENT, handler)
}

// function getWindowEthereum(): any | null {
//   if (typeof window === 'undefined') return null
//   return (window as any).ethereum || null
// }

function createProjectPublicClient(chain: Chain, transport: Transport): PublicClient {
  return createPublicClient({
    name: PROJECT_NAME,
    chain,
    cacheTime: 10_000,
    batch: { multicall: true },
    transport,
  })
}

function createProjectLatencyClient(chain: Chain, transport: Transport): PublicClient {
  return createPublicClient({
    name: `${PROJECT_NAME} (latency)`,
    chain,
    cacheTime: 0,
    batch: { multicall: false },
    transport,
  })
}

const _clientCache = new Map<string, PublicClient>()

function cacheKey(chainId: number, rpcId: string) {
  return `${chainId}::${rpcId}`
}

export function getPublicClientForRpcId(
  rpcId: string,
  chainId: number = getResolvedChainId(),
): PublicClient {
  const key = cacheKey(chainId, rpcId)
  const cached = _clientCache.get(key)
  if (cached) return cached

  const chain = resolveViemChain(chainId)
  const options = getRpcOptions(chainId)
  const option = options.find((o) => o.id === rpcId)

  let client: PublicClient
  if (option?.type === 'wallet') {
    client = createProjectPublicClient(chain, http())
  } else if (option?.type === 'project') {
    client = createProjectPublicClient(chain, option.url ? http(option.url) : http())
  } else {
    client = createProjectPublicClient(chain, http())
  }

  _clientCache.set(key, client)
  return client
}

export function getActivePublicClient(chainId?: number): PublicClient {
  const resolvedChainId = chainId ?? getResolvedChainId()
  return getPublicClientForRpcId(getSelectedRpcId(resolvedChainId), resolvedChainId)
}

export type ActiveRpcInfo = {
  id: string
  type: 'wallet' | 'project'
  label: string
  url?: string
}

export function getActiveRpcInfo(chainId: number = getResolvedChainId()): ActiveRpcInfo {
  const id = getSelectedRpcId(chainId)
  const options = getRpcOptions(chainId)
  const chain = resolveViemChain(chainId)
  const option = options.find((o) => o.id === id)
  if (!option) {
    return {
      id,
      type: 'project',
      label: '项目默认 RPC',
      url: chain.rpcUrls?.default?.http?.[0],
    }
  }

  if (option.type === 'wallet') {
    return {
      id: option.id,
      type: 'wallet',
      label: option.label,
    }
  }

  return {
    id: option.id,
    type: 'project',
    label: option.label,
    url: option.url ?? chain.rpcUrls?.default?.http?.[0],
  }
}

export function getActiveRpcDebugString(chainId?: number): string {
  const info = getActiveRpcInfo(chainId ?? getResolvedChainId())
  if (info.type === 'wallet') return `${info.label} (window.ethereum)`
  return `${info.label}${info.url ? ` (${info.url})` : ''}`
}

export async function measureRpcLatencyMs(
  rpcId: string,
  chainId: number = getResolvedChainId(),
  timeoutMs = 4000,
): Promise<number | null> {
  const chain = resolveViemChain(chainId)
  const options = getRpcOptions(chainId)
  const option = options.find((o) => o.id === rpcId)

  let client: PublicClient
  if (option?.type === 'wallet') {
    client = createProjectLatencyClient(chain, http())
  } else if (option?.type === 'project') {
    client = createProjectLatencyClient(chain, option.url ? http(option.url) : http())
  } else {
    client = createProjectLatencyClient(chain, http())
  }

  const start = performance.now()
  const timeout = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('timeout')), timeoutMs),
  )
  try {
    await Promise.race([client.getBlockNumber(), timeout])
    return Math.max(1, Math.round(performance.now() - start))
  } catch {
    return null
  }
}

/**
 * Backward-compatible export:
 * Existing code imports `publicClient` and uses `publicClient.readContract(...)` etc.
 * This Proxy forwards every call/property access to the client for the current wagmi chain
 * and that chain's selected RPC.
 */
function createPublicClientProxy(): PublicClient {
  return new Proxy({} as any, {
    get(_target, prop) {
      const client = getActivePublicClient() as any
      const value = client[prop]
      if (typeof value === 'function') return value.bind(client)
      return value
    },
  }) as any
}

export const publicClient: PublicClient =
  typeof Proxy !== 'undefined'
    ? createPublicClientProxy()
    : createPublicClient({
        name: PROJECT_NAME,
        // No Proxy (rare): cannot follow wagmi chain; use first configured chain.
        chain: resolveViemChain(SUPPORTED_CHAIN_IDS[0]),
        cacheTime: 10_000,
        batch: { multicall: true },
        transport: http(),
      })
