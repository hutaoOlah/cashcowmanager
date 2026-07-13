import { useEffect } from 'react';
import toast from 'react-hot-toast';
import OGSuccessSVG from '../OGSVG/success';
import OGWarningSVG from '../OGSVG/warning';
import OGErrorSVG from '../OGSVG/error';

export default function OGToast({
  type,
  title
}:{
  type:'SUCCESS' | 'ERROR' | 'WARNING',
  title:string
}){
  useEffect(()=>{
    const timer = setTimeout(() => {
      toast.dismiss()
    }, 1900);
    return ()=>{
      timer && clearTimeout(timer)
    }
  },[])
  return <div className="flex flex-row items-center bg-white py-3 mobile:py-2 px-6 mobile:px-3
  rounded-full overflow-hidden
  shadow-lg shadow-black/20">
    {type == 'SUCCESS' && <OGSuccessSVG/>}
    {type == 'WARNING' && <OGWarningSVG/>}
    {type == 'ERROR' && <OGErrorSVG/>}
    <span className='font-family-medium text-lg mobile:text-sm text-black ml-3'>{title}</span>
  </div>
}