// main 分支地址配置
export const PROJECT_UID = 1
import ABI_PancakeRouter from './ABI/PancakeRouter.json'
import { bsc_net, auv_chain, xlayer_chain } from './customChain'

import ABI_DEX_Pool from './ABI/dex/Pool.json'
import ABI_DEX_VotingEscrow from './ABI/dex/VotingEscrow.json'
import ABI_DEX_VeArtProxy from './ABI/dex/VeArtProxy.json'
import ABI_DEX_RewardsDistributor from './ABI/dex/RewardsDistributor.json'
import ABI_DEX_Voter from './ABI/dex/Voter.json'
import ABI_DEX_Router from './ABI/dex/Router.json'
import ABI_DEX_Minter from './ABI/dex/Minter.json'
import ABI_DEX_PoolFactory from './ABI/dex/PoolFactory.json'

import ABI_Bridge from './ABI/dex/Bridge.json'
import ABI_ERC20Handler from './ABI/dex/ERC20Handler.json'

import ABI_CCEarlyBird from './ABI/CCEarlyBird.json'
import ABI_CCRelation from './ABI/CCRelation.json'
import ABI_CCLedger from './ABI/CCLedger.json'

import USDT_ICON from '@/assets/svg/coins/USDT.svg'
import BNB_ICON from '@/assets/svg/coins/BNB.svg'
import USDC_ICON from '@/assets/svg/coins/USDC.svg'
import { zeroAddress } from 'viem'

export type TOKEN_CONFIG = {
  address: `0x${string}`
  decimals: number
  name: string,
  icon?: string,
}

export type CONTRACT_CONFIG = {
  address: `0x${string}`
  abi: any
}

export const DOMAIN_ID:Record<number,number> = {
  [bsc_net.id]:1,
  [xlayer_chain.id]:2,
  [auv_chain.id]:3,
}

/**************************** TOKEN **************************************/

const USDT_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x55d398326f99059fF775485246999027B3197955`,
  [auv_chain.id]:`0xd1222bB0344A6453e524A6A1Dd0A0F8455d95f63`,
  [xlayer_chain.id]:`0xd34ad525BeB008D18Ae9660F9Bfa2B64b6F0332E`,
}
export function USDT_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: USDT_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'USDT',
    icon: USDT_ICON,
  }
}
export const USDT_RESOURCE_ID = "0x0000000000000000000000000000000000000000000000000000000000000002";

const BNB_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x79D77aa3C4fA91d1A0338EC31eDeE4C69b9055e3`,
}
export function BNB_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: BNB_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'BNB',
    icon: BNB_ICON,
  }
}

const WBNB_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x79D77aa3C4fA91d1A0338EC31eDeE4C69b9055e3`,
}
export function WBNB_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: WBNB_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'WBNB',
    icon: BNB_ICON,
  }
}

const AUV_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: zeroAddress,
  [auv_chain.id]:zeroAddress,
  [xlayer_chain.id]:zeroAddress,
}
export function AUV_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: AUV_COIN_Token_Addresses[chainID] || zeroAddress,
    decimals: 18,
    name: 'AUV',
    icon:BNB_ICON,
  }
}

const WAUV_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x5D0ed70373dD42DF175BC9867354783dB9d9a5F0`,
  [auv_chain.id]:`0x92e2E7B6f82Bc1e9D5eb8AD48baF4F2A16b37624`,
  [xlayer_chain.id]:`0xb4876259697A716E5d2DB03F1d197C95f55dB01d`,
}
export function WAUV_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: WAUV_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'wAUV',
    icon:BNB_ICON
  }
}

// 稳定币1
const USDC_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x6EeCFeA932F08bafEd4391E8e1E77455Dc96dd61`,
  [auv_chain.id]:`0x6EeCFeA932F08bafEd4391E8e1E77455Dc96dd61`,
  [xlayer_chain.id]:`0x6EeCFeA932F08bafEd4391E8e1E77455Dc96dd61`,
}
export function USDC_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: USDC_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'USDC',
    icon:USDC_ICON
  }
}


const CCC_COIN_Token_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x6E8886a2261801971Cf722f66388C0A89F77abD3`,
}
export function CCC_Contract_Config(chainID: number): TOKEN_CONFIG {
  return {
    address: CCC_COIN_Token_Addresses[chainID] || `0x0`,
    decimals: 18,
    name: 'CCC',
    icon:USDC_ICON
  }
}

/**************************** CONTRACT **************************************/
const PancakeRouter_Contract_Addresses: Record<number, `0x${string}`> = {
  [bsc_net.id]: `0x10ED43C718714eb63d5aA57B78B54704E256024E`,
}
export function PancakeRouter_Contract_Config(chainID: number): CONTRACT_CONFIG {
  return {
    address: PancakeRouter_Contract_Addresses[chainID] || `0x0`,
    abi: ABI_PancakeRouter,
  }
}


/*************************************DEX***************************************** */

const DEX_Pool_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x8f3a6302AFb5D5cb69AFE6B558eb2F6Ef2605029`,
}
export function DEX_Pool_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_Pool_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_Pool
  }
}

const DEX_VotingEscrow_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x66DfC06a6114677D4F331E0f0C703E8ffF3Aa27c`,
}
export function DEX_VotingEscrow_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_VotingEscrow_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_VotingEscrow
  }
}

const DEX_VeArtProxy_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x53e0a37ad7763037B51B9dD7cAaf46C2602ab32c`,
}
export function DEX_VeArtProxy_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_VeArtProxy_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_VeArtProxy
  }
}

const DEX_RewardsDistributor_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x38cECc80B67c61CF9555144f495a830A76472d54`,
}
export function DEX_RewardsDistributor_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_RewardsDistributor_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_RewardsDistributor
  }
}

const DEX_Voter_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x15a1b690B3302638e0B6Bc83E1C251c7B9a384b3`,
}
export function DEX_Voter_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_Voter_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_Voter
  }
}

const DEX_Router_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0xaA40FbA40A4566bcCe71ccFbE3419852380d4EF9`,
}
export function DEX_Router_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_Router_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_Router
  }
}

const DEX_Minter_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x74037B4c1D991932f8396ac993d07c417ef038Fa`,
}
export function DEX_Minter_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_Minter_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_Minter
  }
}


const DEX_PoolFactory_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0xEa78590c6f6DE65fb794FB80a4f569B93c3B4a57`,
}
export function DEX_PoolFactory_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:DEX_PoolFactory_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_DEX_PoolFactory
  }
}

/*************************************BRIDGE***************************************** */


const Bridge_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0xD41e31a9ADa0eBFB8FEc3219e93a7B734560D407`,
  [auv_chain.id]:`0x53a3e4f49a89b48E7Fd40eEfcd9bdA91033B47bb`,
  [xlayer_chain.id]:`0xD021684671d6c4eD0793a7b72CdBbd116e49e0d8`,
}
export function Bridge_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:Bridge_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_Bridge
  }
}

const ERC20Handler_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0xA4Ffbeb77c14f24FEe44A0301e44Af748CFb4129`,
  [auv_chain.id]:`0xFDA07B2BE5956Dd92Cc098fA57b5796eAE79DB5A`,
  [xlayer_chain.id]:`0xCa52275Fc32867c9F75A4DB369152c2DCCe57166`,
}
export function ERC20Handler_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:ERC20Handler_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_ERC20Handler
  }
}

/*************************************CCEarlyBird***************************************** */

const CCEarlyBird_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x245fC554D93C250C851c3C0F1b1254D417EA321e`, // test
}
export function CCEarlyBird_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:CCEarlyBird_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_CCEarlyBird
  }
}

/*************************************CCRelation***************************************** */

const CCRelation_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x36ad53884834311A0B78A44bfdf59A59e0E0f98C`, // test
}
export function CCRelation_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:CCRelation_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_CCRelation
  }
}

/*************************************CCLedger***************************************** */

const CCLedger_Contract_Addresses:Record<number,`0x${string}`> = {
  [bsc_net.id]:`0x419bb8b0894fe1a71F1EA1c249181deE1B62106f`, // test
}
export function CCLedger_Contract_Config(chainID:number):CONTRACT_CONFIG{
  return {
    address:CCLedger_Contract_Addresses[chainID] || `0x0`,
    abi:ABI_CCLedger
  }
}