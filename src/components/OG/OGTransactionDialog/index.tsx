import copy from 'copy-to-clipboard'
import { useState } from 'react'
import { getHashScanLink } from '@/common/utils'

import ConfirmSVG from './confirmSVG'
import PendingSVG from './pendingSVG'
import SuccessSVG from '../OGSVG/success'
import ErrorSVG from '../OGSVG/error'


const statusAssets = {
  PENDING:{
    color:'#0DA0FF',
    title:'交易进行中'
  },
  SUCCESS:{
    color:'#2CD56A',
    title:'交易成功'
  },
  CONFIRMIMG:{
    color:'#FED02E',
    title:'交易确认中'
  },
  FAIL:{
    color:'#E94A40',
    title:'交易失败'
  },
} as const


export default function OGTransactionDialog({
  hash,
  chainID,
  type
}:{
 hash?: string,
 chainID?: number,
 type:'PENDING' | 'SUCCESS' | 'CONFIRMIMG' | 'FAIL'
}){
  const [isCopy,setIsCopy] = useState(false)
  async function onCopy(){
    if (hash){
      await copy(hash)
      setIsCopy(true)
      setTimeout(() => {
        setIsCopy(false)
      }, 2000);
    }
  }
  function onGo(){
    if (!chainID) return
    const link = getHashScanLink(chainID) 
    
    if (link && hash){
      window.open(link + hash);
    }
  }
  return <div className="flex flex-row items-center p-4 mobile:p-2 relative bg-white rounded-2xl overflow-hidden
  shadow-lg shadow-black/50 w-[26rem] mobile:w-full">

    {type == 'PENDING' && <PendingSVG/>}
    {type == 'SUCCESS' && <SuccessSVG/>}
    {type == 'CONFIRMIMG' && <ConfirmSVG/>}
    {type == 'FAIL' && <ErrorSVG/>}

    <div className='flex flex-col ml-6 mobile:ml-3'>
      <span className='font-family-medium text-xl mobile:text-base' style={{color:statusAssets[type].color}}>{statusAssets[type].title}</span>
      {hash && <span className='font-family-regular text-sm mobile:text-xs mobile:mt-1 text-normal mt-2 break-all
      cursor-pointer hover:underline mobile:underline hover:text-color-primary' onClick={onGo}>hash: {hash}</span>}
      {hash && <div className='flex flex-row items-center justify-end mt-3 mobile:mt-0'>
        <span className='font-family-regular text-sm mobile:text-xs text-normal bg-transparent px-2 py-1 cursor-pointer
        hover:text-color-primary' onClick={onCopy}>{isCopy ? '已复制' : 'fuzhi '}</span>
      </div>}
    </div>
  </div>
}