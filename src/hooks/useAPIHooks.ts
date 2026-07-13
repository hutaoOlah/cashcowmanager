import { RefreshConfig } from "@/common/utils";
import { useQuery } from "@tanstack/react-query";
import { InviteService, MutilSwapService, PoolsService } from "@/services";
import { useAppKitAccount } from "@reown/appkit/react";
import { formatUnits } from "viem";


export function useDexSwapInfo(params:any){
  const {address} = useAppKitAccount()
  async function queryFn(){
    try {
      
      if (!address || !params.amount || Number(params.amount) == 0)return null
      
      const result:any = await MutilSwapService.getDexRouterData(params)        

      return result.data.data
    } catch(e:any) {
    }
  }
  return useQuery({
    queryKey: ['useDexSwapInfo', address,params.from_token,params.to_token,formatUnits(params.amount,18)],
    queryFn: queryFn,
    enabled: !!address,
    refetchInterval: RefreshConfig.interval_5m,
    placeholderData: (previousData) => previousData,
  });
}

export function useCommunityInfo(address:string){  
  async function queryFn(){
    try {
      if (!address)return
      const info:any = await InviteService.getInviteInfo({address})          
      if (!info)return    
      
      return {
        community_level: info.community_level,
        descendants_count: info.descendants_count,
        direct_children_count: info.direct_children_count,
        early_bird_descendant_total: info.early_bird_descendant_total,
        early_bird_self_total: info.early_bird_self_total,
        self_volume: info.self_volume,
        team_volume: info.team_volume,
        parent:info.parent,
        isBind: info.parent !== '0x0000000000000000000000000000000000000000'
      }
    } catch (e:any) {
      
    }
  }

  return useQuery({
    queryKey: ['useCommunityInfo', address],
    queryFn: queryFn,
    enabled: !!address,
    refetchInterval: RefreshConfig.interval_10m,
  });
}



export function useCommunityList(){
  const {address} = useAppKitAccount()
  async function queryFn(){
    try {
      if (!address)return
      const result:any = await InviteService.getCommunityList({address})     
      return {
        list:result.items,
      }
    } catch(e:any) {
      console.log('useCommunityInfo error',e);
    }
  }
  return useQuery({
    queryKey: ['useCommunityList', address],
    queryFn: queryFn,
    enabled: !!address,
    refetchInterval: RefreshConfig.interval_10m,
  });
}



export function useAllPools(){
  async function queryFn(){
    try {
      const result:any = await PoolsService.getPools()
      let poolList:any[] = []
      result.data.map((item:any)=>{
        poolList.push(item)
      })

      return {
        total:poolList.length,
        list:poolList
      }
    } catch(e:any) {
    }
  }
  return useQuery({
    queryKey: ['useAllPools'],
    queryFn: queryFn,
    // enabled: !!address ,
    refetchInterval: RefreshConfig.interval_10m,
  });
}

export function useMyPools(){
  const {address} = useAppKitAccount()
  async function queryFn(){
    try {
      if (!address)return
      const result:any = await PoolsService.getUserPools({user:address+''})      
      return {
        total:result.data.length,
        list:result.data
      }
    } catch(e:any) {
    }
  }
  return useQuery({
    queryKey: ['useMyPools', address],
    queryFn: queryFn,
    enabled: !!address ,
    refetchInterval: RefreshConfig.interval_10m,
  });
}
export function usePoolsDashboard(pair_ids:string[]){
  const {address} = useAppKitAccount()
  async function queryFn(){
    try {
      if (!address || pair_ids.length == 0)return
      const result:any = await PoolsService.getPoolsDashboard({pair_ids:pair_ids})
      return {
        info:result.data.pools,
      }
    } catch(e:any) {
    }
  }
  return useQuery({
    queryKey: ['usePoolsDashboard', address,pair_ids],
    queryFn: queryFn,
    enabled: !!address ,
    refetchInterval: RefreshConfig.interval_10m,
  });
}
