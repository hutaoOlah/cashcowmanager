import { EVENT_ONEKEY_REQUEST_PASSPHRASE, EVENT_ONEKEY_REQUEST_PIN } from '@/common/define'

export type OneKeyPinResult = { mode: 'device' | 'software'; value?: string }
export type OneKeyPassphraseResult = {
  mode: 'device' | 'software'
  value: string
  save: boolean
}

let pinResolver: ((result: OneKeyPinResult) => void) | null = null
let passphraseResolver: ((result: OneKeyPassphraseResult) => void) | null = null

export function requestPinDialog(): Promise<OneKeyPinResult> {
  return new Promise((resolve) => {
    pinResolver = resolve
    window.eventEmitter?.emit?.(EVENT_ONEKEY_REQUEST_PIN)
  })
}

export function requestPassphraseDialog(): Promise<OneKeyPassphraseResult> {
  return new Promise((resolve) => {
    passphraseResolver = resolve
    window.eventEmitter?.emit?.(EVENT_ONEKEY_REQUEST_PASSPHRASE)
  })
}

export function resolvePinDialog(result: OneKeyPinResult) {
  pinResolver?.(result)
  pinResolver = null
}

export function resolvePassphraseDialog(result: OneKeyPassphraseResult) {
  passphraseResolver?.(result)
  passphraseResolver = null
}
