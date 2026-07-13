import HardwareSDK from '@onekeyfe/hd-common-connect-sdk'
import { UI_EVENT, UI_REQUEST, UI_RESPONSE, DEVICE } from '@onekeyfe/hd-core'
import { ONEKEY_WEBUSB_FILTER } from '@onekeyfe/hd-shared'
import { EVENT_ONEKEY_DEVICE_CONNECT, EVENT_ONEKEY_DEVICE_DISCONNECT } from '@/common/define'
import { requestPassphraseDialog, requestPinDialog } from './oneKeyUiPrompts'

export { HardwareSDK, ONEKEY_WEBUSB_FILTER }

let initialized = false
let initPromise: Promise<void> | null = null

export function isWebUsbSupported() {
  return typeof navigator !== 'undefined' && Boolean(navigator.usb)
}

export async function ensureOneKeyWebUsb() {
  if (initialized) return
  if (initPromise) return initPromise

  initPromise = (async () => {
    await HardwareSDK.init({
      env: 'webusb',
      debug: import.meta.env.DEV,
      fetchConfig: true,
    })
    bindHardwareEvents()
    initialized = true
  })()

  return initPromise
}

function bindHardwareEvents() {
  HardwareSDK.on(UI_EVENT, async (message: { type?: string }) => {
    switch (message.type) {
      case UI_REQUEST.REQUEST_PIN: {
        const pinResult = await requestPinDialog()
        if (pinResult.mode === 'device') {
          await HardwareSDK.uiResponse({
            type: UI_RESPONSE.RECEIVE_PIN,
            payload: '@@ONEKEY_INPUT_PIN_IN_DEVICE',
          })
        } else {
          await HardwareSDK.uiResponse({
            type: UI_RESPONSE.RECEIVE_PIN,
            payload: pinResult.value ?? '',
          })
        }
        break
      }

      case UI_REQUEST.REQUEST_PASSPHRASE: {
        const passResult = await requestPassphraseDialog()
        if (passResult.mode === 'device') {
          await HardwareSDK.uiResponse({
            type: UI_RESPONSE.RECEIVE_PASSPHRASE,
            payload: { passphraseOnDevice: true, value: '' },
          })
        } else {
          await HardwareSDK.uiResponse({
            type: UI_RESPONSE.RECEIVE_PASSPHRASE,
            payload: {
              value: passResult.value,
              passphraseOnDevice: false,
              save: passResult.save,
            },
          })
        }
        break
      }

      default:
        break
    }
  })

  HardwareSDK.on(DEVICE.CONNECT, (payload: unknown) => {
    window.eventEmitter?.emit?.(EVENT_ONEKEY_DEVICE_CONNECT, payload)
  })

  HardwareSDK.on(DEVICE.DISCONNECT, (payload: unknown) => {
    window.eventEmitter?.emit?.(EVENT_ONEKEY_DEVICE_DISCONNECT, payload)
  })
}

export async function authorizeOneKeyUsb() {
  if (!isWebUsbSupported()) {
    throw new Error('当前浏览器不支持 WebUSB，请使用 Chrome 或 Edge 桌面版')
  }

  await ensureOneKeyWebUsb()
  await navigator.usb!.requestDevice({ filters: ONEKEY_WEBUSB_FILTER })
}

export type OneKeySearchDevice = {
  connectId?: string
  deviceId?: string
}

export async function searchOneKeyDevices() {
  await ensureOneKeyWebUsb()
  const result = await HardwareSDK.searchDevices()
  if (!result.success) {
    throw new Error(result.payload.error)
  }
  return result.payload as OneKeySearchDevice[]
}

export async function getOneKeyDeviceFeatures(connectId: string) {
  await ensureOneKeyWebUsb()
  const features = await HardwareSDK.getFeatures(connectId)
  if (!features.success) {
    throw new Error(features.payload.error)
  }
  return features.payload
}
