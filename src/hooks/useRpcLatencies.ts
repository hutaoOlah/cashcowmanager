import { useEffect, useMemo, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { getRpcOptions, getSelectedRpcId, measureRpcLatencyMs, onRpcChanged, setSelectedRpcId, type RpcOption } from '@/walletContract/viemClients'

export type RpcLatencyItem = RpcOption & {
  latencyMs: number | null
  isSelected: boolean
  isAvailable: boolean
}

function isWalletRpcAvailable(): boolean {
  if (typeof window === 'undefined') return false
  return !!(window as any).ethereum
}

export function useRpcLatencies(options?: { refetchIntervalMs?: number; timeoutMs?: number }) {
  const refetchIntervalMs = options?.refetchIntervalMs ?? 60_000
  const timeoutMs = options?.timeoutMs ?? 4_000
  const queryClient = useQueryClient()

  const [selectedRpcId, setSelectedRpcIdState] = useState(getSelectedRpcId())

  useEffect(() => {
    return onRpcChanged(() => setSelectedRpcIdState(getSelectedRpcId()))
  }, [])

  const rpcOptions = useMemo(() => getRpcOptions(), [])

  const latenciesQuery = useQuery({
    queryKey: ['rpcLatencies', rpcOptions.map((o) => o.id).join('|')],
    queryFn: async () => {
      const results: Record<string, number | null> = {}
      // keep it sequential to avoid hammering endpoints
      for (const opt of rpcOptions) {
        if (opt.type === 'wallet' && !isWalletRpcAvailable()) {
          results[opt.id] = null
          continue
        }
        results[opt.id] = await measureRpcLatencyMs(opt.id, timeoutMs)
      }
      return results
    },
    refetchInterval: refetchIntervalMs,
  })

  const items: RpcLatencyItem[] = useMemo(() => {
    const latencyMap = latenciesQuery.data || {}
    return rpcOptions.map((opt) => {
      const available = opt.type === 'wallet' ? isWalletRpcAvailable() : true
      return {
        ...opt,
        latencyMs: latencyMap[opt.id] ?? null,
        isSelected: opt.id === selectedRpcId,
        isAvailable: available,
      }
    })
  }, [latenciesQuery.data, rpcOptions, selectedRpcId])

  function selectRpc(rpcId: string) {
    setSelectedRpcId(rpcId)
    setSelectedRpcIdState(rpcId)
    // ensure UI/data reacts immediately
    queryClient.invalidateQueries()
  }

  return {
    items,
    selectedRpcId,
    selectRpc,
    isRefreshing: latenciesQuery.isFetching,
    refresh: () => latenciesQuery.refetch(),
  }
}


