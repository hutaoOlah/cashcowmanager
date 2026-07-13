
import { createFileRoute, ErrorComponent } from '@tanstack/react-router'
import { useEffect } from 'react'
import NProgress from 'nprogress'
import BodyContent from '@/components/bodyContent'
import Administrator from '@/routesComponents/administrator'


export const Route = createFileRoute('/')({
  component: RouteComponent,

  beforeLoad: async () => {
    NProgress.start()
  },
  loader: async () => {
    NProgress.done()

    return {}
  },
  errorComponent: ({ error }: any) => {
    return <ErrorComponent error={error} />
  },
})

function RouteComponent() {
  useEffect(()=>{
    window.scrollTo(0,0)
  },[])

  return <div className='flex flex-col min-h-screen items-center pt-[10rem] mobile:pt-[6rem]'>
    <BodyContent className='items-center !max-w-[750px]'>
      <Administrator/>
    </BodyContent>
  </div>
}
