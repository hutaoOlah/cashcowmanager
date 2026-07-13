import {
  encodeFunctionData,
  serializeTransaction,
  type Address,
  type Hex,
} from 'viem'
import {
  estimateFeesPerGas,
  estimateGas,
  getTransactionCount,
  simulateContract,
} from 'viem/actions'
import { publicClient } from '@/walletContract/viemClients'
import { HardwareSDK, ensureOneKeyWebUsb } from './oneKeyWebUsb'
import type { CONTRACT_CONFIG } from '@addresses'

export const DEFAULT_EVM_PATH = "m/44'/60'/0'/0/0"

function toQtyHex(value: bigint): Hex {
  return `0x${value.toString(16)}` as Hex
}

export async function getOneKeyEvmAddress(
  connectId: string,
  deviceId: string,
  path: string = DEFAULT_EVM_PATH,
) {
  await ensureOneKeyWebUsb()
  const result = await HardwareSDK.evmGetAddress(connectId, deviceId, {
    path,
    showOnOneKey: false,
  })
  if (!result.success) {
    throw new Error(result.payload.error)
  }
  return result.payload.address as Address
}

export async function signAndSendOneKeyContractTx({
  connectId,
  deviceId,
  account,
  contractConfig,
  functionName,
  args,
  value,
  chainId,
  path = DEFAULT_EVM_PATH,
}: {
  connectId: string
  deviceId: string
  account: Address
  contractConfig: CONTRACT_CONFIG
  functionName: string
  args: readonly unknown[]
  value?: bigint
  chainId: number
  path?: string
}): Promise<Hex> {
  await ensureOneKeyWebUsb()

  const simulation = await simulateContract(publicClient, {
    address: contractConfig.address,
    abi: contractConfig.abi,
    functionName,
    args,
    account,
    value,
  })

  const data = encodeFunctionData({
    abi: contractConfig.abi,
    functionName,
    args: args as any[],
  })

  const [nonce, fees] = await Promise.all([
    getTransactionCount(publicClient, { address: account }),
    estimateFeesPerGas(publicClient),
  ])

  let gas =
    simulation.request.gas ??
    (await estimateGas(publicClient, {
      account,
      to: contractConfig.address,
      data,
      value,
    }))
  gas = (gas * 120n) / 100n

  const txValue = value ?? 0n
  const maxFeePerGas = fees.maxFeePerGas != null ? BigInt(fees.maxFeePerGas) : null
  const maxPriorityFeePerGas =
    fees.maxPriorityFeePerGas != null
      ? BigInt(fees.maxPriorityFeePerGas)
      : maxFeePerGas
  const gasPrice = fees.gasPrice != null ? BigInt(fees.gasPrice) : null
  const isEip1559 = maxFeePerGas != null

  const oneKeyTx = isEip1559
    ? {
        to: contractConfig.address,
        value: toQtyHex(txValue),
        gasLimit: toQtyHex(gas),
        nonce: toQtyHex(BigInt(nonce)),
        data,
        chainId,
        maxFeePerGas: toQtyHex(maxFeePerGas),
        maxPriorityFeePerGas: toQtyHex(maxPriorityFeePerGas ?? maxFeePerGas),
      }
    : {
        to: contractConfig.address,
        value: toQtyHex(txValue),
        gasPrice: toQtyHex(gasPrice!),
        gasLimit: toQtyHex(gas),
        nonce: toQtyHex(BigInt(nonce)),
        data,
        chainId,
      }

  const signResult = await HardwareSDK.evmSignTransaction(connectId, deviceId, {
    path,
    transaction: oneKeyTx,
    keepSession: true,
  })

  if (!signResult.success) {
    throw new Error(signResult.payload.error)
  }

  const { r, s, v } = signResult.payload
  const vBigInt = BigInt(v)

  const serializable = isEip1559
    ? {
        type: 'eip1559' as const,
        chainId,
        nonce,
        gas,
        to: contractConfig.address,
        value: txValue,
        data,
        maxFeePerGas: maxFeePerGas!,
        maxPriorityFeePerGas: maxPriorityFeePerGas ?? maxFeePerGas!,
      }
    : {
        chainId,
        nonce,
        gas,
        to: contractConfig.address,
        value: txValue,
        data,
        gasPrice: gasPrice!,
      }

  const signature = isEip1559
    ? {
        r: r as Hex,
        s: s as Hex,
        yParity: Number(vBigInt <= 1n ? vBigInt : vBigInt % 2n) as 0 | 1,
      }
    : {
        r: r as Hex,
        s: s as Hex,
        v: vBigInt,
      }

  const serialized = serializeTransaction(serializable, signature)
  return publicClient.sendRawTransaction({ serializedTransaction: serialized })
}
