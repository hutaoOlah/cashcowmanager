import { BNB_Contract_Config, USDT_Contract_Config } from "@addresses";
import BNB_ICON from '@/assets/svg/coins/BNB.svg'
import USDT_ICON from '@/assets/svg/coins/USDT.svg'

export function CHAIN_TOKEN_LIST(chainID:number):any{  
  return {
    "BNB": {
      ...BNB_Contract_Config(chainID),
      "symbol": "BNB",
      "chainId": chainID,
      "primary": true,
      "logoURI": BNB_ICON
    },
    "USDT": {
      ...USDT_Contract_Config(chainID),
      "symbol": "USDT",
      "chainId": chainID,
      "logoURI": USDT_ICON
    }  
  }
}

