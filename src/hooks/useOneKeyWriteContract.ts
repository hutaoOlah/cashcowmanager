import { publicClient } from '@/walletContract/viemClients'
import { signAndSendOneKeyContractTx } from '@/hardware/oneKeyEvm'
import { isAppActive } from '@/common/appLifecycle'
import type { CONTRACT_CONFIG } from '@addresses'
import type { Address } from 'viem'
import { waitForTransactionReceipt } from 'viem/actions'
import React, { useCallback, useRef, useState } from 'react'
import { useChainId } from 'wagmi'
import toast from 'react-hot-toast'
import OGTransactionDialog from '@/components/OG/OGTransactionDialog'
import OGToast from '@/components/OG/OGToast'

function getErrorMessage(error: unknown) {
  const e = error as {
    reason?: string
    shortMessage?: string
    message?: string
    details?: string
  }
  if (e?.reason) return e.reason
  if (e?.shortMessage) return e.shortMessage
  if (e?.message) return e.message
  if (e?.details) return e.details
  return 'unknown error'
}

export function useOneKeyWriteContract() {
  const chainID = useChainId()
  const [writing, setWriting] = useState(false)
  const writingRef = useRef(false)
  const successFun = useRef<((hash: string) => void) | null>(null)
  const errorFun = useRef<(() => void) | null>(null)

  const handleTransactionSubmitted = useCallback(
    async (hash: unknown) => {
      if (typeof hash !== 'string') {
        writingRef.current = false
        setWriting(false)
        toast.dismiss()
        toast.custom(
          React.createElement(OGToast, {
            type: 'ERROR',
            title: (hash as { message?: string })?.message ?? '交易失败',
          }),
        )
        errorFun.current?.()
        setTimeout(() => toast.dismiss(), 2000)
        return
      }

      toast.custom(
        React.createElement(OGTransactionDialog, {
          type: 'CONFIRMIMG',
          hash,
          chainID,
        }),
        { duration: 99999999999999, id: 'TOAST_ID' },
      )

      const transactionReceipt = await waitForTransactionReceipt(publicClient, {
        hash: hash as `0x${string}`,
      })

      if (transactionReceipt.status === 'success') {
        setTimeout(() => {
          successFun.current?.(hash)
          toast.dismiss()
        }, 500)
        toast.custom(
          React.createElement(OGTransactionDialog, {
            type: 'SUCCESS',
            hash,
            chainID,
          }),
          { duration: 2000, id: 'TOAST_ID' },
        )
      } else {
        toast.custom(
          React.createElement(OGTransactionDialog, {
            type: 'FAIL',
            hash,
            chainID,
          }),
          { duration: 3000, id: 'TOAST_ID' },
        )
        setTimeout(() => toast.dismiss(), 2000)
        errorFun.current?.()
      }

      writingRef.current = false
      setWriting(false)
    },
    [chainID],
  )

  const onWriteContract = useCallback(
    async ({
      connectId,
      deviceId,
      account,
      contractConfig,
      functionName,
      args,
      value,
      onSuccess,
      onError,
    }: {
      connectId: string
      deviceId: string
      account: Address
      contractConfig: CONTRACT_CONFIG
      functionName: string
      args: readonly unknown[]
      value?: bigint
      onSuccess?: (hash: string) => void
      onError?: () => void
    }) => {
      if (!isAppActive()) return

      successFun.current = onSuccess ?? null
      errorFun.current = onError ?? null

      if (writingRef.current) return
      writingRef.current = true
      setWriting(true)

      toast.custom(
        React.createElement(OGTransactionDialog, { type: 'PENDING', chainID }),
        { duration: 99999999999999, id: 'TOAST_ID' },
      )

      try {
        const hash = await signAndSendOneKeyContractTx({
          connectId,
          deviceId,
          account,
          contractConfig,
          functionName,
          args,
          value,
          chainId: chainID,
        })
        await handleTransactionSubmitted(hash)
      } catch (error: unknown) {
        const errorMessage = getErrorMessage(error)
        toast.dismiss()
        toast.custom(
          React.createElement(OGToast, { type: 'ERROR', title: errorMessage }),
        )
        errorFun.current?.()
        writingRef.current = false
        setWriting(false)
        setTimeout(() => toast.dismiss(), 2000)
      }
    },
    [chainID, handleTransactionSubmitted],
  )

  return { writing, onWriteContract }
}
