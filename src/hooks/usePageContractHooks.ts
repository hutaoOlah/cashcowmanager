import { RefreshConfig } from "@/common/utils";
import { useAppKitAccount } from "@reown/appkit/react";
import { useQuery } from "@tanstack/react-query";
import { useChainId } from "wagmi";

export function useHomePageContract(){
  const {address} = useAppKitAccount()
  const chainID = useChainId()
  async function queryFn(){
    if (!address){
      return null
    }

    return {
    } as any
  }

  return useQuery({
    queryKey: ['useHomePageContract', address],
    queryFn: queryFn,
    enabled: !!address && !!chainID,
    refetchInterval: RefreshConfig.interval_10m,
  });
}


