import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { OGButton, OGButtonBorder } from '@/components/OG/OGButton'
import { Z_INDEX_WITH_VERIFY } from '@/common/define'
import {
  EVENT_ONEKEY_REQUEST_PASSPHRASE,
  EVENT_ONEKEY_REQUEST_PIN,
} from '@/common/define'
import {
  resolvePassphraseDialog,
  resolvePinDialog,
} from '@/hardware/oneKeyUiPrompts'

const BLIND_KEYBOARD_MAP = ['7', '8', '9', '4', '5', '6', '1', '2', '3']

type DialogMode = 'pin' | 'passphrase' | null

export default function OGHardwareDialog() {
  const [mode, setMode] = useState<DialogMode>(null)
  const [pinDigits, setPinDigits] = useState<string[]>([])
  const [passphrase, setPassphrase] = useState('')
  const [savePassphrase, setSavePassphrase] = useState(false)

  useEffect(() => {
    const openPin = () => {
      setPinDigits([])
      setMode('pin')
    }
    const openPassphrase = () => {
      setPassphrase('')
      setSavePassphrase(false)
      setMode('passphrase')
    }

    window.eventEmitter?.on?.(EVENT_ONEKEY_REQUEST_PIN, openPin)
    window.eventEmitter?.on?.(EVENT_ONEKEY_REQUEST_PASSPHRASE, openPassphrase)

    return () => {
      window.eventEmitter?.removeListener?.(EVENT_ONEKEY_REQUEST_PIN, openPin)
      window.eventEmitter?.removeListener?.(
        EVENT_ONEKEY_REQUEST_PASSPHRASE,
        openPassphrase,
      )
    }
  }, [])

  function closeDialog() {
    setMode(null)
    setPinDigits([])
    setPassphrase('')
    setSavePassphrase(false)
  }

  function onPinDevice() {
    resolvePinDialog({ mode: 'device' })
    closeDialog()
  }

  function onPinConfirm() {
    resolvePinDialog({ mode: 'software', value: pinDigits.join('') })
    closeDialog()
  }

  function onPassphraseDevice() {
    resolvePassphraseDialog({ mode: 'device', value: '', save: false })
    closeDialog()
  }

  function onPassphraseConfirm() {
    resolvePassphraseDialog({
      mode: 'software',
      value: passphrase,
      save: savePassphrase,
    })
    closeDialog()
  }

  if (!mode) return null

  return createPortal(
    <div
      className={`fixed inset-0 flex items-center justify-center bg-black/70 px-4 ${Z_INDEX_WITH_VERIFY}`}
    >
      <div className="w-full max-w-md rounded-2xl border border-color-border bg-[#101115] p-6 shadow-lg">
        {mode === 'pin' ? (
          <>
            <h2 className="font-family-medium text-xl text-white">输入 PIN</h2>
            <p className="mt-2 font-family-regular text-sm text-color-disable-text">
              建议在设备上输入 PIN；也可使用盲键盘输入。
            </p>
            <div className="mt-4 text-center font-family-medium text-2xl tracking-[0.5em] text-white">
              {'•'.repeat(pinDigits.length) || ' '}
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {BLIND_KEYBOARD_MAP.map((mapped, idx) => (
                <button
                  key={mapped}
                  type="button"
                  className="rounded-lg border border-color-border py-3 font-family-medium text-lg text-white transition-colors hover:border-color-primary"
                  onClick={() => setPinDigits((prev) => [...prev, mapped])}
                >
                  {idx + 1}
                </button>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <OGButton title="在设备上输入" onClick={onPinDevice} />
              <OGButtonBorder
                title="清除"
                onClick={() => setPinDigits([])}
              />
              <OGButtonBorder title="确认" onClick={onPinConfirm} />
            </div>
          </>
        ) : (
          <>
            <h2 className="font-family-medium text-xl text-white">输入 Passphrase</h2>
            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="请输入 Passphrase"
              className="mt-4 w-full rounded-lg border border-color-border bg-black/60 px-4 py-3 font-family-medium text-base text-white placeholder:text-color-disable-text outline-none focus:border-color-primary/80"
            />
            <label className="mt-3 flex items-center gap-2 font-family-regular text-sm text-white">
              <input
                type="checkbox"
                checked={savePassphrase}
                onChange={(e) => setSavePassphrase(e.target.checked)}
              />
              本次会话保存
            </label>
            <div className="mt-4 flex flex-col gap-2">
              <OGButton title="在设备上输入" onClick={onPassphraseDevice} />
              <OGButtonBorder title="确认" onClick={onPassphraseConfirm} />
            </div>
          </>
        )}
      </div>
    </div>,
    document.body,
  )
}
