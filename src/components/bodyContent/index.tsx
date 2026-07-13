import classNames from "classnames";
import styles from './index.module.css'
import { useLayoutEffect, useState } from "react";
import { useIsMobile } from "@/hooks/useCustomHooks";
export default function BodyContent({
  children,
  className
}:{
  children:any,
  className?:string
}){
  const isMobile = useIsMobile()
  const [windowSize,setWindowSize] = useState({
    width:window.innerWidth,
    height:window.innerHeight
  })
  useLayoutEffect(()=>{
    window.addEventListener('resize',()=>{      
      setWindowSize({
        width:window.innerWidth,
        height:window.innerHeight
      })
    })
  },[])
  return <div className={classNames('flex flex-col transition-all mobile:px-3 relative capitalize z-[9]',styles.bodyContent,className)}
  style={{width:isMobile ? windowSize.width : windowSize.width - 96}}>{children}</div>
}
export function BodyMainContent({
  children,
  className
}:{
  children:any,
  className?:string
}){
  return <div className={classNames('flex flex-col transition-all z-[10]',styles.bodyMainContent,className)}>{children}</div>
}