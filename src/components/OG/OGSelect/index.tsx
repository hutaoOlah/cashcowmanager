import { useBodyScrollLock } from '@/hooks/useBodyScrollLock'
import { motion, AnimatePresence } from 'motion/react'
import { useState, useRef, useEffect, useCallback, type ReactNode } from 'react'
import { ArrowDownUp } from 'lucide-react';

export default function OGSelect({
  data,
  value,
  onChange,
  renderTrigger,
}:{
  data:any[],
  value?:any,
  onChange:(value:any)=>void,
  renderTrigger?: (props: {
    onClick: () => void,
    showList: boolean,
    value?: any,
    triggerRef: React.RefObject<HTMLDivElement | null>,
  }) => ReactNode,
}) {
  const [showList, setShowList] = useState(false)
  const triggerRef = useRef<HTMLDivElement>(null)
  const [positionInfo, setPositionInfo] = useState<any>(null)
  const rafIdRef = useRef<number | null>(null)

  const getPosition = useCallback(() => {
    const el = triggerRef.current
    if (!el) return null

    const rect = el.getBoundingClientRect()
    const next = {
      // 相对于视口的位置
      top: rect.top,
      left: rect.left,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
      // 相对于页面的位置
      pageTop: rect.top + window.scrollY,
      pageLeft: rect.left + window.scrollX,
      // 元素中心点
      centerX: rect.left + rect.width / 2,
      centerY: rect.top + rect.height / 2,
    }

    setPositionInfo((prev: any) => {
      if (
        prev &&
        prev.top === next.top &&
        prev.left === next.left &&
        prev.width === next.width &&
        prev.height === next.height &&
        prev.pageTop === next.pageTop &&
        prev.pageLeft === next.pageLeft
      ) {
        return prev
      }
      return next
    })

    return next
  }, [])

  const scheduleGetPosition = useCallback(() => {
    if (rafIdRef.current != null) return
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null
      getPosition()
    })
  }, [getPosition])

  useEffect(() => {
    // 仅在下拉展开时，监听滚动/缩放并做 rAF 节流更新
    if (!showList) return

    // 打开时先同步一次，避免首次定位闪动
    getPosition()

    const handleResize = () => scheduleGetPosition()
    const handleScroll = () => scheduleGetPosition()

    window.addEventListener('resize', handleResize)
    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('scroll', handleScroll)

      if (rafIdRef.current != null) {
        window.cancelAnimationFrame(rafIdRef.current)
        rafIdRef.current = null
      }
    }
  }, [getPosition, scheduleGetPosition, showList])

  const modalRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  useBodyScrollLock({
    modalSelector: modalRef,
    scrollContentSelector: scrollRef,
    enabled: showList,
  })

  const handleTriggerClick = () => {
    getPosition()
    setShowList(!showList)
  }

  return <div className="flex flex-col" ref={modalRef}>
    {renderTrigger ? renderTrigger({
      onClick: handleTriggerClick,
      showList,
      value,
      triggerRef,
    }) : (
      <div 
        ref={triggerRef}
        id='OGSelectTrigger' 
        className="flex cursor-pointer flex-row items-center bg-black justify-between border border-color-primary rounded-xl mobile:rounded-lg px-4 py-2" 
        onClick={handleTriggerClick}>
        <div className='flex flex-row items-center justify-between w-full'>
          <span className="text-white text-base font-family-regular">{value?.name}</span>
          <div className='flex flex-row items-center'>
            <span className="text-white text-base font-family-regular">{value?.value}</span>
            <ArrowDownUp className={`size-5 ml-2 transition-all ${showList ? 'rotate-180' : ''}`} />
          </div>
        </div>
      </div>
    )}
    <AnimatePresence>
      {
        showList && <SelectItem scrollRef={scrollRef} 
        data={data} positionInfo={positionInfo} 
        onClose={()=>setShowList(false)}
        onChange={(value:any)=>{
          setShowList(false)
          onChange(value)
        }}
        />
      }
    </AnimatePresence>
  </div>
}
function SelectItem({data, positionInfo, onClose, scrollRef, onChange}:{data:any[], positionInfo:any, onClose:()=>void, scrollRef:any, onChange:(value:any)=>void}) {
  return <div className='flex flex-col fixed top-6 mobile:top-3 left-0 w-full h-full z-[10]'>
    <div className='w-full h-full bg-transparent' onClick={onClose}/>
    <motion.div ref={scrollRef} className='absolute bg-[#0F1015CC] border border-[#2C2E38] rounded-xl mobile:rounded-lg overflow-hidden max-h-[200px] overflow-y-scroll' style={{
      top:positionInfo.top + positionInfo.height,
      left:positionInfo.left,
      width:positionInfo.width,
    }}
    initial={{height:0}}
    animate={{height:'auto'}}
    exit={{height:0}}
    transition={{duration:0.3}}
    >
      {
        data.map((item:any,index:number)=>{
          return <motion.div key={item.id} className='flex flex-row items-center justify-between cursor-pointer py-2 mobile:py-1 px-4'
          initial={{x:-200}}
          animate={{x:0}}
          transition={{duration:0.3, delay:index * 0.05}}
          onClick={()=>{
            onChange(item)
          }}
          >
            <span className='text-white text-sm font-family-regular'>{item.name}</span>
            <span className='text-white text-sm font-family-regular'>{item?.value}</span>
          </motion.div>
        })
      }
    </motion.div>
  </div>
}