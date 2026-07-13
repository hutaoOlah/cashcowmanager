import { useEffect, type ReactNode } from 'react'
import OGHardwareDialog from '@/components/OG/OGHardwareDialog'
import { ensureOneKeyWebUsb } from '@/hardware/oneKeyWebUsb'

export default function HardwareProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    void ensureOneKeyWebUsb()
  }, [])

  return (
    <>
      {children}
      <OGHardwareDialog />
    </>
  )
}
