import { Loader } from 'lucide-react'
import { Wallet } from 'lucide-react'

type ButtonPorps = {
  title:string,
  onClick?:(e?:any)=>void,
  className?:string,
  disable?:boolean,
  loading?:boolean
  arrow?:true,
  open?:boolean
}
export const OGButton = (porps:ButtonPorps)=>{
  return <div className={`flex-shrink-0 font-family-medium text-2xl mobile:text-base py-2 mobile:py-2 px-6 mobile:px-3
    w-full flex flex-row justify-center items-center relative group bg-color-primary transition-all
    rounded-xl overflow-hidden text-[#101115]
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed active:shadow-none active:translate-none hover:shadow-none hover:translate-none' : 'cursor-pointer'}
    ${porps.disable && '!bg-color-disable !text-color-disable-text '}
    ${porps.loading && '!bg-color-primary-80'}
    ${porps.className}
  `} onClick={(e:any)=>{
    e.stopPropagation();
    if (porps.disable || porps.loading)return
    porps.onClick && porps.onClick(e)
  }} style={{fontWeight:500}}>
    {porps.loading && <Loader className='mr-2 size-5 animate-spin'/>}
    {porps.title}
  </div>
}

export const OGButtonBorder = (porps:ButtonPorps)=>{

  return <div className={`flex-shrink-0 box-border font-family-medium text-2xl mobile:text-base py-2 mobile:py-2 px-6 mobile:px-3
    w-full flex flex-row justify-center items-center relative group transition-all
    rounded-xl overflow-hidden text-color-primary bg-[#FCD7401A]
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed active:!shadow-none hover:!shadow-none' : 'cursor-pointer'}
    ${porps.disable && '!border-color-disable !text-color-disable-text '}
    ${porps.loading && '!border-color-primary-80 !text-color-primary-80'}
    ${porps.className}
  `} onClick={(e:any)=>{
    e.stopPropagation();
    if (porps.disable || porps.loading)return
    porps.onClick && porps.onClick(e)
  }} style={{fontWeight:500}}>
    {porps.loading && <Loader className='mr-2 size-5 animate-spin'/>}
    {porps.title}
  </div>
}


export const OGSecondButton = (porps:ButtonPorps)=>{
  return <div className={`flex-shrink-0 font-family-regular text-2xl mobile:text-base py-2 mobile:py-2 px-6 mobile:px-3
    w-full flex flex-row justify-center items-center relative group bg-color-secondary transition-all
    rounded-full overflow-hidden text-white
    hover:shadow hover:shadow-color-secondary-80 hover:shadow-lg
    active:shadow active:shadow-color-secondary-80 active:shadow-lg
    active:-translate-y-0.5
    hover:-translate-y-0.5
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed active:shadow-none active:translate-none hover:shadow-none hover:translate-none' : 'cursor-pointer'}
    ${porps.disable && '!bg-color-disable !text-color-disable-text'}
    ${porps.loading && '!bg-color-secondary-80 '}
    ${porps.className}
  `} onClick={(e:any)=>{
    e.stopPropagation();
    if (porps.disable || porps.loading)return
    porps.onClick && porps.onClick(e)
  }}>
    {porps.loading && <Loader className='mr-2 size-5 animate-spin'/>}
    {porps.title}
  </div>
}

export const OGConnectButton = (porps:ButtonPorps)=>{
  return <div className={`flex-shrink-0 font-family-regular text-2xl mobile:text-base py-2 px-6 mobile:px-3 mobile:py-2
    w-full flex flex-row justify-center items-center relative group bg-color-primary transition-all
    rounded-xl overflow-hidden text-[#101115]
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed' : 'cursor-pointer'}
    ${porps.disable && '!bg-color-disable !text-color-disable-text hover:shadow-none hover:translate-none'}
    ${porps.loading && '!bg-color-loading hover:shadow-none hover:translate-none'}
    ${porps.className}
  `} onClick={(e:any)=>{
    e.stopPropagation();
    if (porps.disable || porps.loading)return
    porps.onClick && porps.onClick(e)
  }}>
    <Wallet className='mr-2 size-5 text-black'/>
    {porps.title}
  </div>
}

export const OGConnectedButton = (porps:ButtonPorps)=>{

  return <div className={`flex-shrink-0 font-family-regular text-xl mobile:text-base py-2 mobile:py-2 px-6 mobile:px-3
    w-full flex flex-row justify-center items-center relative group bg-color-primary transition-all
    rounded-xl overflow-hidden text-[#101115]
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed' : 'cursor-pointer'}
    ${porps.disable && '!bg-color-disable !text-color-disable-text hover:shadow-none hover:translate-none'}
    ${porps.loading && '!bg-color-loading hover:shadow-none hover:translate-none'}
    ${porps.className}
  `}>
    <Wallet className='mr-2 size-5 text-[#101115]'/>
    {porps.title}
  </div>
}

export const OGButtonRejectBorder = (porps:ButtonPorps)=>{

  return <div className={`flex-shrink-0 box-border font-family-regular text-2xl mobile:text-base py-2 mobile:py-2 px-6 mobile:px-3
    w-full flex flex-row justify-center items-center relative group border border-color-error transition-all
    rounded-full overflow-hidden text-color-error bg-transparent
    hover:shadow-[inset_0px_0px_30px_0] hover:shadow-color-error-80
    active:shadow-[inset_0px_0px_30px_0] active:shadow-color-error-80
    ${(porps.disable || porps.loading) ? 'cursor-not-allowed active:!shadow-none hover:!shadow-none' : 'cursor-pointer'}
    ${porps.disable && '!border-color-disable !text-color-disable-text '}
    ${porps.loading && '!border-color-error-80 !text-color-error-80'}
    ${porps.className}
  `} onClick={(e:any)=>{
    e.stopPropagation();
    if (porps.disable || porps.loading)return
    porps.onClick && porps.onClick(e)
  }}>
    {porps.loading && <Loader className='mr-2 size-5 animate-spin'/>}
    {porps.title}
  </div>
}