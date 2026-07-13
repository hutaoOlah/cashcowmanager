import { getActivePublicClient, publicClient } from "@/walletContract/viemClients";
import { useQuery } from "@tanstack/react-query";
import React,{ useCallback, useEffect, useRef, useState } from "react";
import { erc20Abi, formatUnits, parseUnits, zeroAddress } from "viem";
import { waitForTransactionReceipt } from "viem/actions";
import { useChainId, useReadContracts, useWalletClient } from "wagmi";
import { useAppKitAccount } from "@reown/appkit/react";
import { DEX_Router_Contract_Config, DEX_Pool_Contract_Config, DEX_PoolFactory_Contract_Config, PancakeRouter_Contract_Config, type CONTRACT_CONFIG, type TOKEN_CONFIG, AUV_Contract_Config, USDT_Contract_Config, CCEarlyBird_Contract_Config, CCLedger_Contract_Config } from "@addresses";
import { RefreshConfig } from "@/common/utils";
import toast from "react-hot-toast";
import OGTransactionDialog from "@/components/OG/OGTransactionDialog"
import OGToast from "@/components/OG/OGToast"
import { SwapGetAmountType } from "@/common/define";
import { isAppActive } from "@/common/appLifecycle";
import { CCC_Contract_Config } from "@/walletContract/addresses.test";


export function useWriteContractCustom(){
  const [writing,setWriting] = useState(false)
  const chainID = useChainId()
  const {address} = useAppKitAccount()
  const { data: walletClient } = useWalletClient({ chainId: chainID })
  // Guard against duplicate submissions even when callbacks capture stale state
  const writingRef = useRef(false)
  const successFun = useRef<any>(null)
  const errorFun = useRef<any>(null)
  
  function getErrorMessage(error: any) {
    let errorMessage = 'unknown error'
    if (error) {
      if (error.reason) {
        errorMessage = error.reason
      } else if (error.shortMessage) {
        errorMessage = error.shortMessage
      } else if (error.message) {
        errorMessage = error.message
      } else if (error.details) {
        errorMessage = error.details
      } else {
        errorMessage = 'unknow error'
      }
    } else {
      errorMessage = 'unknow error'
    }
    return errorMessage
  }
  
  
  const onWriteContract = useCallback(async ({
    contractConfig,
    functionName,
    args,
    value,
    onSuccess,
    onError,
  }: {
    contractConfig: CONTRACT_CONFIG;
    functionName: string;
    args: any[];
    value?: bigint;
    onSuccess?: (hash:string) => void;
    onError?: () => void;
  }) => {
    // If the wallet WebView is backgrounded/closed, do not initiate new tx requests
    if (!isAppActive()) return

    successFun.current = onSuccess
    errorFun.current = onError

    // useRef guard avoids stale-closure issues (writing isn't in deps)
    if (writingRef.current) return;
    writingRef.current = true;
    setWriting(true);

    toast.custom(React.createElement(OGTransactionDialog, { type: 'PENDING', chainID }), {
      duration:99999999999999,
      id:'TOAST_ID'
    })

    try {
      const account = address as `0x${string}`
      if (!walletClient) {
        toast.dismiss()
        toast.custom(React.createElement(OGToast, { type: 'ERROR', title:'请连接钱包'}))
        writingRef.current = false
        setWriting(false)
        return
      }
      let params:any = {
        ...contractConfig,
        functionName,
        args,
        account
      }
      if (value){
        params.value = value
      }
      
      // 先做预估：预估失败则直接终止，不进入 writeContract（避免 TP 弹原生交易确认弹框）
      let request:any
      try {
        const simulateResult = await publicClient.simulateContract(params)
        request = simulateResult?.request
        // // Estimate gasLimit with a safety buffer (wallets sometimes under-estimate or add extra internal calls)
        // // Prefer simulate's request.gas if present; otherwise call estimateContractGas.
        // if (request) {
        //   let gas: bigint | undefined = request.gas as bigint | undefined
        //   if (!gas) {
        //     try {
        //       gas = await publicClient.estimateContractGas(params as any)
        //     } catch (e) {
        //       console.log('estimateContractGas error=-==', e)
        //     }
        //   }

        //   if (gas) {
        //     // +20% buffer to reduce out-of-gas risk on volatile chains / routers
        //     const bufferedGas = (gas * 120n) / 100n
        //     request.gas = bufferedGas
        //   }
        // }        
        // // Force gasPrice to 5 gwei; avoid mixing EIP-1559 fields with gasPrice
        // if (request) {
        //   delete request.maxFeePerGas
        //   delete request.maxPriorityFeePerGas
        //   request.gasPrice =  parseUnits('5', 9)
        // }
      } catch (error:any) {
        console.log('simulateContract error=-==', error);
        const errorMessage = getErrorMessage(error)

        if (!errorMessage.includes('User rejected the request')){
          // upload crash log
        }

        toast.dismiss();
        toast.custom(React.createElement(OGToast, { type: 'ERROR', title:errorMessage}))
        errorFun.current && errorFun.current()
        writingRef.current = false
        setWriting(false);
        setTimeout(() => {
          toast.dismiss();
        }, 2000);
        return
      }

      // 预估通过才发起交易
      try {
        const result = await walletClient.writeContract(request)
        // const result = await walletClient.writeContract(params)
        handleTransactionSubmitted(result)
      } catch (error:any) {
        console.log('writeContract error=-==', error);
        const errorMessage = getErrorMessage(error)
        
        if (!errorMessage.includes('User rejected the request')){
          // upload crash log
        }

        toast.dismiss();
        toast.custom(React.createElement(OGToast, { type: 'ERROR', title:errorMessage}))
        errorFun.current && errorFun.current()
        writingRef.current = false
        setWriting(false);
        setTimeout(() => {
          toast.dismiss();
        }, 2000);
        return
      }
    } catch (error:any) {
      // 兜底：理论上不会走到这里，但避免意外情况下 writing 状态无法恢复
      console.log('onWriteContract unexpected error=-==',error);
      const errorMessage = getErrorMessage(error)
      toast.dismiss();
      toast.custom(React.createElement(OGToast, { type: 'ERROR', title:errorMessage}))
      errorFun.current && errorFun.current()
      writingRef.current = false
      setWriting(false);
      setTimeout(() => {
        toast.dismiss();
      }, 2000);
    }
    
    /*
    writeContract({
      ...contractConfig,
      functionName,
      args
    }, {
      onSuccess: handleTransactionSubmitted,
      onError: (e: any) => {
        toast.dismiss();
        toast.custom(React.createElement(OGToast, { type: 'ERROR', title:e.shortMessage || e.details}))
        setWriting(false);
        setTimeout(() => {
          toast.dismiss();
        }, 2000);
      }
    });
    */
  },[address,walletClient])
  
  async function handleTransactionSubmitted(hash:any){
    if (typeof(hash) != 'string'){
      writingRef.current = false
      setWriting(false)
      toast.dismiss()
      toast.custom(React.createElement(OGToast, { type: 'ERROR', title:hash.message}))
      errorFun.current && errorFun.current()
      setTimeout(() => {
        toast.dismiss();
      }, 2000);
      return
    }

    toast.custom(React.createElement(OGTransactionDialog, { type: 'CONFIRMIMG', hash:hash, chainID }), {
      duration:99999999999999,
      id:'TOAST_ID'
    })

    const transactionReceipt = await waitForTransactionReceipt(publicClient,{ hash:hash as `0x${string}` })
    if (transactionReceipt.status == 'success'){
      setTimeout(() => {
        successFun.current && successFun.current(hash)
        toast.dismiss();
        // submit tx to blockchain
      }, 500);

      toast.custom(React.createElement(OGTransactionDialog, { type: 'SUCCESS', hash:hash, chainID }), {
        duration:2000,
        id:'TOAST_ID'
      })

    }else {
      toast.custom(React.createElement(OGTransactionDialog, { type: 'FAIL', hash:hash, chainID }), {
        duration:3000,
        id:'TOAST_ID'
      })
      setTimeout(() => {
        toast.dismiss();
      }, 2000);
      errorFun.current && errorFun.current()
    }
    writingRef.current = false
    setWriting(false)
  }

  return { writing, onWriteContract }
}

export function useApprove({
  tokenAddress,
  spenderAddress,
  cost,
  onApproveSuccess,
  onApproveError,
  onFinish
}: {
  tokenAddress: TOKEN_CONFIG,
  spenderAddress: CONTRACT_CONFIG,
  cost?: number | string,
  onApproveSuccess?: () => void,
  onApproveError?: () => void,
  onFinish?: () => void
}) {
  const { address } = useAppKitAccount()
  const [isApproved, setIsApproved] = useState(false);
  const chainID = useChainId()
  const [allowanceData, setAllowanceData] = useState(0n)
  const { data: walletClient } = useWalletClient({ chainId: chainID })

  async function getAllowance() {
    const allowance = await publicClient.readContract({
      address: tokenAddress.address,
      abi: erc20Abi,
      functionName: 'allowance',
      args: [(address as `0x${string}`) || '0x0', spenderAddress.address]
    })
    setAllowanceData(allowance)
  }

  useEffect(() => {

    if (address) {
      getAllowance()
    }

  }, [address, tokenAddress.address, spenderAddress.address])

  const [isPending, setIsPending] = useState(false)
  const costValue = parseUnits(Number(cost || 0).toString() || '100000', tokenAddress.decimals!)

  async function handleTransactionSubmitted(hash: `0x${string}`) {
    const transactionReceipt = await waitForTransactionReceipt(publicClient, { hash })

    if (transactionReceipt.status == 'success') {
      getAllowance()
      onApproveSuccess && onApproveSuccess()
    } else {
      onApproveError && onApproveError()
    }
    onFinish && onFinish()
    setIsPending(false)
  }

  async function approve(value?:number | string) {
    setIsPending(true)

    if (!walletClient) {
      toast.dismiss()
      toast.custom(React.createElement(OGToast, { type: 'ERROR', title: '请连接钱包' }))
      setIsPending(false)
      return
    }
    try {
      
      const result = await walletClient.writeContract({
        abi: erc20Abi,
        address: tokenAddress.address,
        functionName: 'approve',
        args: [spenderAddress.address, value ? parseUnits(value.toString(), tokenAddress.decimals!) : costValue],
      })
      
      handleTransactionSubmitted(result)
    } catch(error:any){
      let errorMessage = 'unknown error'
      if (error) {
        if (error.reason) {
          errorMessage = error.reason
        } else if (error.shortMessage) {
          errorMessage = error.shortMessage
        } else if (error.message) {
          errorMessage = error.message
        } else if (error.details) {
          errorMessage = error.details
        } else {
          errorMessage = 'unknow error'
        }
      } else {
        errorMessage = 'unknow error'
      }

      toast.dismiss();
      toast.custom(React.createElement(OGToast, { type: 'ERROR', title: errorMessage }))
      setIsPending(false);
      setTimeout(() => {
        toast.dismiss();
      }, 3000);
    }

    // writeContract({
    //   abi: erc20Abi,
    //   address: tokenAddress.address,
    //   functionName: 'approve',
    //   args: [spenderAddress.address, costValue],

    // }, {
    //   onSuccess: handleTransactionSubmitted,
    //   onError: (e: any) => {
    //     toast.error(e.shortMessage || e.details)
    //     setIsPending(false)
    //   }
    // })
  }

  useEffect(() => {
    if (!allowanceData) {
      setIsApproved(false)
    } else {
      const allowance = Number(formatUnits(allowanceData, tokenAddress.decimals!))
      if (allowance < Number(cost)) {
        setIsApproved(false)
      } else {
        setIsApproved(true)
      }
    }
  }, [allowanceData, cost])
  return { isApproved, isPending, allowanceData, approve, getAllowance }
}

export function useWalletCoinBalances(){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  async function queryFn(){
    if (!address){
      return null
    }
    try {    

      const balance = await publicClient.getBalance({address:address as `0x${string}`})

      const [usdtResult, cccResult, ccledgerResult] = await publicClient.multicall(
        {
          contracts:[
            {
              address:USDT_Contract_Config(chainID).address,
              abi:erc20Abi,
              functionName:'balanceOf',
              args:[address as `0x${string}`]
            },
            {
              address:CCC_Contract_Config(chainID).address,
              abi:erc20Abi,
              functionName:'balanceOf',
              args:[address as `0x${string}`]
            },
            {
              address:CCLedger_Contract_Config(chainID).address,
              abi:CCLedger_Contract_Config(chainID).abi,
              functionName:'balanceOf',
              args:[address as `0x${string}`]
            }
          ]
        }
      ) as any[]
      const usdtBalance = formatUnits(usdtResult.result || 0n,USDT_Contract_Config(chainID).decimals!)
      const cccBalance = formatUnits(cccResult.result || 0n,CCC_Contract_Config(chainID).decimals!)
      const reCashBalance = formatUnits(ccledgerResult.result[0] || 0n,18)
      const cashBalance = formatUnits(ccledgerResult.result[1] || 0n,18)

      return {
        symbol:formatUnits(balance,18),
        USDT:usdtBalance,
        CCC:cccBalance,
        reCash:reCashBalance,
        cash:cashBalance

      } as any
      
    } catch (e:any){
      console.log('useWalletCoinBalances error',e);
    }
  }

  return useQuery({
    queryKey: ['useWalletCoinBalances', address,chainID],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_10m,
  });
}

export function useSwapGetAmount(
  amount:string,
  swapType:SwapGetAmountType,
  fromDecimals:number,
  toDecimals:number,
  path:string[]
){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  
  async function queryFn(){
    if (!address || !chainID || !amount || !Number(amount)){
      return null
    }
    try {
      // from 改变   获取to  调用 getAmountsOut
      // to改变 获取from     调用 getAmountsIn
      const args = [
        parseUnits(amount,swapType == SwapGetAmountType.FROM_TO ? fromDecimals : toDecimals),
        path
      ]      
      const result:bigint[] = await publicClient.readContract({
        ...PancakeRouter_Contract_Config(chainID),
        functionName:swapType == SwapGetAmountType.FROM_TO ? 'getAmountsOut' : 'getAmountsIn', // getAmountsOut  getAmountsIn
        args
      }) as bigint[]
      
      
      return {
        from:formatUnits(result[0],fromDecimals).toFixedDecimal(6),
        to:formatUnits(result[result.length - 1],toDecimals).toFixedDecimal(6)
      }
    } catch (e:any) {
      if (e.shortMessage.indexOf('INSUFFICIENT_LIQUIDITY') > -1){
        return {
          from:'0',
          to:'0',
          error:'component.InsufficentLiquidityForThisTrade'
        }
      }else {
        toast.error(e.shortMessage || e.message)
      }
    }
  }

  return useQuery({
    queryKey: ['useSwapGetAmount', address,amount,fromDecimals,toDecimals,path,swapType],
    queryFn: queryFn,
    enabled: !!address && !!chainID && !!amount,
    refetchInterval: RefreshConfig.interval_10m,
  });
}


export function useCoinBalances(coinAddress:any,coinDecimals:any,isPrimary:boolean = false){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  async function queryFn(){
    if (!address || !coinAddress){
      return null
    }
    if (isPrimary){
      const balance = await publicClient.getBalance({address:address as `0x${string}`})
      return {
        balance:formatUnits(balance,18)
      } as any
    }

    const result = await publicClient.readContract({
        abi:erc20Abi,
        address:coinAddress,
        functionName:'balanceOf', 
        args:[address as any] 
      },
    ) as bigint

    return {
      balance:formatUnits(result,Number(coinDecimals))
    } as any
  }

  return useQuery({
    queryKey: ['useCoinBalances', address,chainID,coinAddress,isPrimary],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_10m,
  });
}




// export function useInviteInfo(address: string) {
//   const chainID = useChainId()

//   async function queryFn() {
//     if (!address || !chainID || !isAddress(address)) {
//       return null
//     }

//     if (address === '0x0000000000000000000000000000000000000001') {
//       return {
//         isBind: true,
//       }
//     }

//     try {
//       const result = await publicClient.readContract({
//         ...CCRelation_Contract_Config(chainID),
//         functionName: 'Inviter',
//         args: [address]
//       }) as `0x${string}`
//       return {
//         inviter: result,
//         isBind: result !== '0x0000000000000000000000000000000000000000'
//       }

//     } catch (e: any) {
//       console.log('useInviteInfo error', e);
//     }
//   }

//   return useQuery({
//     queryKey: ['useInviteInfo', address],
//     queryFn: queryFn,
//     enabled: !!address && !!chainID,
//     refetchInterval: RefreshConfig.interval_5m,
//   });
// }


export function useDexGetAmount(
  amount:string,
  swapType:SwapGetAmountType,
  fromDecimals:number,
  toDecimals:number,
  path:any[]
){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  async function queryFn(){
    if (!address || !chainID || !amount || !Number(amount)){
      return null
    }
    try {   
      const args = [
        parseUnits(amount,swapType == SwapGetAmountType.FROM_TO ? fromDecimals : toDecimals),
        path
      ]    

      const result:bigint[] = await publicClient.readContract({
        ...DEX_Router_Contract_Config(chainID),
        functionName: 'getAmountsOut',
        args
      }) as bigint[]

      let from = ''
      let to = ''
      if (swapType == SwapGetAmountType.FROM_TO){
        from = amount
        to = formatUnits(result[result.length - 1],toDecimals).toFixedDecimal(4)
      }else {
        to = amount
        from = formatUnits(result[result.length - 1],fromDecimals).toFixedDecimal(4)
      }

      return {
        from,
        to
      }
    } catch (e:any) {
      console.log('useDexGetAmount error',e);

      if (e.shortMessage.indexOf('ds-math-sub-underflow') > -1 && e.functionName == 'getAmountsIn'){
        return {
          from:'0',
          to:amount,
          error:'swap.InsufficentLiquidityForThisTrade'
        }
      }
    }
  }

  return useQuery({
    queryKey: ['useDexGetAmount', address, amount,fromDecimals,toDecimals,path],
    queryFn: queryFn,
    enabled: !!address && !!chainID && !!amount,
    refetchInterval: RefreshConfig.interval_1m,
  });
}


export function useBridgeCoinBalances(
  coinAddress: `0x${string}` | string,
  coinDecimals: number,
  chainID: number
) {
  const { address } = useAppKitAccount()
  async function queryFn() {
    if (!address || !coinAddress) {
      return null
    }

    const client = getActivePublicClient(chainID)

    if (coinAddress.toLowerCase() == AUV_Contract_Config(chainID).address.toLowerCase()){
      const balance = await publicClient.getBalance({address:address as `0x${string}`})
      return { balance: formatUnits(balance, coinDecimals) } as const
    }

    const result = (await client.readContract({
      abi: erc20Abi,
      address: coinAddress as `0x${string}`,
      functionName: 'balanceOf',
      args: [address as `0x${string}`],
    })) as bigint

    return { balance: formatUnits(result, coinDecimals) } as const
  }

  return useQuery({
    queryKey: ['useBridgeCoinBalances', address, chainID, coinAddress, coinDecimals],
    queryFn,
    enabled: !!address && !!chainID && !!coinAddress,
    refetchInterval: RefreshConfig.interval_10m,
  })
}


export function useExistTokenPool(tokenA:string,tokenB:string,isStable:boolean){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  
  async function queryFn(){
    if (!address || !chainID){
      return null
    }
    
    try {
     
      const info = await publicClient.readContract({
        ...DEX_PoolFactory_Contract_Config(chainID),
        functionName:'getPool',
        args:[tokenA,tokenB,isStable]
      }) as `0x${string}`

      return {
        isExist:info != zeroAddress,
        lpAddress: info
      }
    } catch (e:any) {     
      console.log('useExistTokenPool error',e);
    }
  }

  return useQuery({
    queryKey: ['useExistTokenPool', address,tokenA,tokenB,isStable],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_1m,
  });
}


export function useAddLiquidityGetReserves(
  tokenA:any,
  tokenB:any,
  isStable:boolean,
  isExist:boolean
){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  
  async function queryFn(){
    if (!address || !chainID || !isExist){
      return null
    }
    try {
      const args = [
        tokenA.address,
        tokenB.address,
        isStable,
        DEX_PoolFactory_Contract_Config(chainID).address
      ]
      const result:bigint[] = await publicClient.readContract({
        ...DEX_Router_Contract_Config(chainID),
        functionName:'getReserves',
        args
      }) as bigint[]

      return {
        reserveA:Number(formatUnits(result[0],tokenA.decimals!)),
        reserveB:Number(formatUnits(result[1],tokenB.decimals!)),
      }
    } catch (e:any) {
      console.log('useAddLiquidityGetReserves error',e);
    }
  }

  return useQuery({
    queryKey: ['useAddLiquidityGetReserves', address,tokenA.address,tokenB.address,isExist],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_1m,
  });
}


export function useLiquidityBalance(LpAddress:string){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  const poolAbi = DEX_Pool_Contract_Config(chainID).abi
  
  async function queryFn(){
    if (!address || !LpAddress || LpAddress === zeroAddress){
      
      return null
    }
    try {
      
      const lp = LpAddress as `0x${string}`
      const poolReads = await publicClient.multicall({
        allowFailure: true,
        contracts:[
          { address: lp, abi: erc20Abi, functionName:'balanceOf', args:[address as `0x${string}`] },
          { address: lp, abi: erc20Abi, functionName:'totalSupply', args:[] },
          { address: lp, abi: poolAbi, functionName:'token0', args:[] },
          { address: lp, abi: poolAbi, functionName:'token1', args:[] },
          { address: lp, abi: poolAbi, functionName:'getReserves', args:[] },
        ],
      })      

      const userBal = poolReads[0].status === 'success' ? (poolReads[0].result as bigint) : 0n
      const totalSup = poolReads[1].status === 'success' ? (poolReads[1].result as bigint) : 0n
      const token0Addr = poolReads[2].status === 'success' ? (poolReads[2].result as `0x${string}`) : (zeroAddress as `0x${string}`)
      const token1Addr = poolReads[3].status === 'success' ? (poolReads[3].result as `0x${string}`) : (zeroAddress as `0x${string}`)
      const reserves =
        poolReads[4].status === 'success'
          ? (poolReads[4].result as readonly [bigint, bigint, bigint])
          : null

      let token0 = {
        address: token0Addr,
        symbol: '',
        decimals: 18,
        reserve: '0',
      }
      let token1 = {
        address: token1Addr,
        symbol: '',
        decimals: 18,
        reserve: '0',
      }

      if (token0Addr !== zeroAddress && token1Addr !== zeroAddress && reserves) {
        const metaReads = await publicClient.multicall({
          allowFailure: true,
          contracts: [
            { address: token0Addr, abi: erc20Abi, functionName: 'symbol', args: [] },
            { address: token0Addr, abi: erc20Abi, functionName: 'decimals', args: [] },
            { address: token1Addr, abi: erc20Abi, functionName: 'symbol', args: [] },
            { address: token1Addr, abi: erc20Abi, functionName: 'decimals', args: [] },
          ],
        })
        const dec0 = metaReads[1].status === 'success' ? Number(metaReads[1].result) : 18
        const dec1 = metaReads[3].status === 'success' ? Number(metaReads[3].result) : 18
        const sym0 = metaReads[0].status === 'success' ? String(metaReads[0].result) : ''
        const sym1 = metaReads[2].status === 'success' ? String(metaReads[2].result) : ''
        token0 = {
          address: token0Addr,
          symbol: sym0,
          decimals: dec0,
          reserve: formatUnits(reserves[0], dec0).toFixedDecimal(dec0),
        }
        token1 = {
          address: token1Addr,
          symbol: sym1,
          decimals: dec1,
          reserve: formatUnits(reserves[1], dec1).toFixedDecimal(dec1),
        }
      }

      return {
        userBalance: formatUnits(userBal, 18).toFixedDecimal(18),
        totalSupply: formatUnits(totalSup, 18).toFixedDecimal(18),
        token0,
        token1,
        reserve0: reserves?.[0],
        reserve1: reserves?.[1],
        blockTimestampLast: reserves?.[2]?.toString(),
        percentage: Number(formatUnits(userBal, 18)).div(Number(formatUnits(totalSup, 18))).toFixedDecimal(4),
      } as any
      
    } catch (e:any){
      console.log('useLiquidityBalance error',e);
    }
  }

  return useQuery({
    queryKey: ['useLiquidityBalance', address,chainID,LpAddress],
    queryFn: queryFn,
    enabled: !!address && !!chainID && !!LpAddress && LpAddress !== zeroAddress,
    refetchInterval: RefreshConfig.interval_1m,
  });
}


/**
 * Reads ERC-20 decimals and symbol from chain for a known token address.
 */
export function useErc20TokenMeta(chainId: number, tokenAddress: `0x${string}` | undefined) {
  const enabled = Boolean(tokenAddress && tokenAddress !== zeroAddress);
  const { data, isPending, isError } = useReadContracts({
    contracts:
      enabled && tokenAddress
        ? [
            { address: tokenAddress, abi: erc20Abi, functionName: 'decimals', chainId },
            { address: tokenAddress, abi: erc20Abi, functionName: 'symbol', chainId },
          ]
        : [],
    query: { enabled },
  });

  const decimalsRaw = data?.[0]?.status === 'success' ? data[0].result : undefined;
  const symbolRaw = data?.[1]?.status === 'success' ? data[1].result : undefined;

  const decimals =
    typeof decimalsRaw === 'bigint'
      ? Number(decimalsRaw)
      : typeof decimalsRaw === 'number'
        ? decimalsRaw
        : 18;
  const symbol = typeof symbolRaw === 'string' ? symbolRaw : '';

  return { decimals, symbol, isPending, isError };
}



export function usePresaleNodeList() {
  const chainID = useChainId()
  const {address} = useAppKitAccount()
  async function queryFn() {
    if (!address || !chainID) {
      return null
    }

    try {
      const [nodeInfoCall, purchaseInfoCall, whitelistCall, purchaseStartTimeCall] = await publicClient.multicall({
        contracts: [
          {
            ...CCEarlyBird_Contract_Config(chainID),
            functionName: 'getTiers',
            args: [[0,1,2,3,4]]
          },
          {
            ...CCEarlyBird_Contract_Config(chainID),
            functionName: 'getPurchaseInfo',
            args: [address]
          },
          {
            ...CCEarlyBird_Contract_Config(chainID),
            functionName: 'whitelist',
            args: [address]
          },
          {
            ...CCEarlyBird_Contract_Config(chainID),
            functionName: 'purchaseStartTime',
            args: []
          }
        ]
      })

      const purchaseInfo = purchaseInfoCall.status === 'success' ? purchaseInfoCall.result as any[] : []
      const nodeInfo:any[] = nodeInfoCall.status === 'success' ? nodeInfoCall.result as any[] : []
      const hasPurchased:boolean = purchaseInfoCall.status === 'success' ? purchaseInfo[0] as boolean : false
      const purchaserTier:number = purchaseInfoCall.status === 'success' ? Number(purchaseInfo[2] as bigint) : 0
      const purchasedTime:number = purchaseInfoCall.status === 'success' ? Number(purchaseInfo[1] as bigint) : 0

      return {
        nodeInfo,
        hasPurchased,
        purchaserNodeInfo:hasPurchased ? nodeInfo[purchaserTier] : {},
        purchasedTier:purchaserTier,
        purchasedTime,
        isWhiteList:whitelistCall.status === 'success' ? whitelistCall.result as boolean : false,
        openTime:purchaseStartTimeCall.status === 'success' ? Number(purchaseStartTimeCall.result as bigint) : 0,//1785585600  1780315200
      }

    } catch (e: any) {
      console.log('usePresaleNodeList error', e);
    }
  }

  return useQuery({
    queryKey: ['usePresaleNodeList', address],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_5m,
  });
}



export function usePendingReferralRewards(){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  
  async function queryFn(){
    if (!address || !chainID){
      return null
    }
    try {
      const result = await publicClient.readContract({
        ...CCEarlyBird_Contract_Config(chainID),
        functionName:'pendingReferralRewards',
        args:[address]
      }) as bigint
      
      return {
        reward:formatUnits(result,18)
      }
    } catch (e:any) {
      console.log('usePendingReferralRewards error',e);
    }
  }

  return useQuery({
    queryKey: ['usePendingReferralRewards', address],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_1m,
  });
}


export function useAdministatorV3Positions(){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  
  async function queryFn(){
    if (!address || !chainID){
      return null
    }
    try {
      const result = await publicClient.readContract({
        ...CCEarlyBird_Contract_Config(chainID),
        functionName:'getPositionAmounts',
        args:[]
      }) as bigint[]
      
      return {
        amount:Number(formatUnits(result[0],18)).minus(0.1)
      }
    } catch (e:any) {
      console.log('useAdministatorV3Positions error',e);
    }
  }

  return useQuery({
    queryKey: ['useAdministatorV3Positions', address],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_1m,
  });
}
