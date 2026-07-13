import { OGButton, OGConnectButton } from '@/components/OG/OGButton'
import { useAdministatorV3Positions } from '@/hooks/useContractHooks'
import { useOneKeyHardware } from '@/hooks/useOneKeyHardware'
import { useOneKeyWriteContract } from '@/hooks/useOneKeyWriteContract'
import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { CCEarlyBird_Contract_Config } from '@addresses'
import { useChainId } from 'wagmi'
import { parseUnits } from 'viem'

export default function Administrator() {
  const administatorV3Positions = useAdministatorV3Positions()
  const [amount, setAmount] = useState('')
  const chainID = useChainId()
  const oneKey = useOneKeyHardware()
  const { writing, onWriteContract } = useOneKeyWriteContract()

  async function onConnectOneKey() {
    try {
      await oneKey.connectFirstDevice()
      toast.success('OneKey 已连接')
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error)
      if (!/cancel|abort|denied/i.test(message)) {
        toast.error(message || '连接 OneKey 失败')
      }
    }
  }

  function onWithdraw() {
    if (!oneKey.connectId || !oneKey.deviceId || !oneKey.address) {
      toast.error('请先连接 OneKey')
      return
    }

    if (Number(amount) > Number(administatorV3Positions.data?.amount)) {
      toast.error('余额不足')
      return
    }

    onWriteContract({
      connectId: oneKey.connectId,
      deviceId: oneKey.deviceId,
      account: oneKey.address,
      contractConfig: CCEarlyBird_Contract_Config(chainID),
      functionName: 'removeLiquidity',
      args: [parseUnits(amount, 18)],
      onSuccess: () => {
        administatorV3Positions.refetch()
        toast.success('提取成功')
        setAmount('')
      },
    })
  }

  const isConnecting = oneKey.isAuthorizing || oneKey.isSearching

  return (
    <div className="flex flex-col items-center w-full space-y-4 mobile:space-y-2">
      {!oneKey.isSupported ? (
        <span className="font-family-regular text-sm text-color-disable-text">
          请使用 Chrome / Edge 桌面版浏览器连接 OneKey
        </span>
      ) : !oneKey.address ? (
        <OGConnectButton
          title="连接 OneKey"
          onClick={onConnectOneKey}
          loading={isConnecting}
        />
      ) : (
        <span className="font-family-regular text-sm text-color-disable-text">
          OneKey: {oneKey.address.slice(0, 6)}...{oneKey.address.slice(-4)}
        </span>
      )}

      <span className="font-family-regular text-xl mobile:text-sm text-white tracking-wide">
        合约持有的 V3 仓位 NFT 的 USDT 数量
      </span>
      <span
        className="font-family-medium text-4xl mobile:text-2xl text-white tracking-wide"
        style={{ fontWeight: '500' }}
      >
        {String(administatorV3Positions.data?.amount || 0).toFixedDecimal(4)}
      </span>
      <input
        type="text"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder="请输入要提取的 USDT 数量"
        className={`w-full rounded-lg border border-color-border bg-black/60 px-4 py-3 font-family-medium text-xl mobile:text-base text-white placeholder:text-color-disable-text outline-none focus:border-color-primary/80 transition-colors
          ${amount ? '!border-color-primary' : ''}
        `}
      />
      <OGButton
        title="提取"
        onClick={onWithdraw}
        disable={Number(amount) <= 0 || !oneKey.address}
        loading={writing}
      />
    </div>
  )
}
