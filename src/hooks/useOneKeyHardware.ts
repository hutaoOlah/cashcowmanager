import { useCallback, useEffect, useState } from 'react'
import {
  authorizeOneKeyUsb,
  ensureOneKeyWebUsb,
  getOneKeyDeviceFeatures,
  isWebUsbSupported,
  searchOneKeyDevices,
  type OneKeySearchDevice,
} from '@/hardware/oneKeyWebUsb'
import { getOneKeyEvmAddress } from '@/hardware/oneKeyEvm'
import type { Address } from 'viem'
import {
  EVENT_ONEKEY_DEVICE_CONNECT,
  EVENT_ONEKEY_DEVICE_DISCONNECT,
} from '@/common/define'

export function useOneKeyHardware() {
  const [isReady, setIsReady] = useState(false)
  const [isAuthorizing, setIsAuthorizing] = useState(false)
  const [isSearching, setIsSearching] = useState(false)
  const [devices, setDevices] = useState<OneKeySearchDevice[]>([])
  const [connectId, setConnectId] = useState<string>()
  const [deviceId, setDeviceId] = useState<string>()
  const [address, setAddress] = useState<Address>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let cancelled = false

    ensureOneKeyWebUsb()
      .then(() => {
        if (!cancelled) setIsReady(true)
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : String(err))
        }
      })

    const onConnect = () => setError(undefined)
    const onDisconnect = () => {
      setConnectId(undefined)
      setDeviceId(undefined)
      setAddress(undefined)
      setDevices([])
    }

    window.eventEmitter?.on?.(EVENT_ONEKEY_DEVICE_CONNECT, onConnect)
    window.eventEmitter?.on?.(EVENT_ONEKEY_DEVICE_DISCONNECT, onDisconnect)

    return () => {
      cancelled = true
      window.eventEmitter?.removeListener?.(EVENT_ONEKEY_DEVICE_CONNECT, onConnect)
      window.eventEmitter?.removeListener?.(
        EVENT_ONEKEY_DEVICE_DISCONNECT,
        onDisconnect,
      )
    }
  }, [])

  const authorizeUsb = useCallback(async () => {
    setIsAuthorizing(true)
    setError(undefined)
    try {
      await authorizeOneKeyUsb()
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
      throw err
    } finally {
      setIsAuthorizing(false)
    }
  }, [])

  const searchDevices = useCallback(async () => {
    setIsSearching(true)
    setError(undefined)
    try {
      const found = await searchOneKeyDevices()
      setDevices(found)

      const first = found[0]
      if (first?.connectId) {
        setConnectId(first.connectId)
        if (first.deviceId) {
          setDeviceId(first.deviceId)
        } else {
          const features = await getOneKeyDeviceFeatures(first.connectId)
          setDeviceId(features.device_id ?? undefined)
        }
      }

      return found
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err)
      setError(message)
      throw err
    } finally {
      setIsSearching(false)
    }
  }, [])

  const connectFirstDevice = useCallback(async () => {
    await authorizeUsb()
    const found = await searchDevices()

    const first = found[0]
    if (!first?.connectId) {
      throw new Error('未找到 OneKey 设备')
    }

    const resolvedConnectId = first.connectId
    let resolvedDeviceId = first.deviceId
    if (!resolvedDeviceId) {
      const features = await getOneKeyDeviceFeatures(resolvedConnectId)
      resolvedDeviceId = features.device_id ?? undefined
    }
    if (!resolvedDeviceId) {
      throw new Error('无法获取设备 ID')
    }

    const evmAddress = await getOneKeyEvmAddress(resolvedConnectId, resolvedDeviceId)
    setAddress(evmAddress)

    return {
      connectId: resolvedConnectId,
      deviceId: resolvedDeviceId,
      address: evmAddress,
    }
  }, [authorizeUsb, searchDevices])

  return {
    isSupported: isWebUsbSupported(),
    isReady,
    isAuthorizing,
    isSearching,
    devices,
    connectId,
    deviceId,
    address,
    error,
    authorizeUsb,
    searchDevices,
    connectFirstDevice,
  }
}
