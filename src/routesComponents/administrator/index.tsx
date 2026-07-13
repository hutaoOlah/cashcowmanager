import { OGButton } from '@/components/OG/OGButton'
import { useAdministatorV3Positions } from '@/hooks/useContractHooks'
import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { CCEarlyBird_Contract_Config } from '@addresses'
import { useChainId } from 'wagmi'
import { useWriteContractCustom } from '@/hooks/useContractHooks'
import { parseUnits } from 'viem'

export default function Administrator() {
  const administatorV3Positions = useAdministatorV3Positions()
  const [amount,setAmount] = useState('')  
  const chainID = useChainId()
  const { writing, onWriteContract } = useWriteContractCustom()
  function onWithdraw(){
    if (Number(amount) > Number(administatorV3Positions.data?.amount)){
      toast.error('余额不足');
      return;
    }

    onWriteContract({
      contractConfig: CCEarlyBird_Contract_Config(chainID),
      functionName: 'removeLiquidity',
      args:[parseUnits(amount,18)],
      onSuccess:()=>{
        administatorV3Positions.refetch()
        toast.success('提取成功');
        setAmount('')
      }
    })
  }


  return (
    <div className='flex flex-col items-center w-full space-y-4 mobile:space-y-2'>
      <span className="font-family-regular text-xl mobile:text-sm text-white tracking-wide">
      合约持有的 V3 仓位 NFT 的 USDT 数量
      </span>
      <span className="font-family-medium text-4xl mobile:text-2xl text-white tracking-wide" style={{fontWeight:'500'}}>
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
      <OGButton title="提取" onClick={onWithdraw}
      disable={Number(amount) <= 0}
      loading={writing} />

    </div>
  )
}