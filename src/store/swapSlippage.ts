import { create } from "zustand"
import { persist, createJSONStorage } from 'zustand/middleware'

type SwapSlippageType = {

  slippage:number,
  deadline:number,

  updateSlippage:(slippage:number)=>void,
  updateDeadline:(deadline:number)=>void,
  clearStorage:()=>void
}

const STORAGE_KEY = 'swap_slippage'

const VERSION = 0.1

const initialState = { slippage:0.5, deadline:20 }

export const useSwapSlippageInfo = create<SwapSlippageType>()(
  persist(
    (set) => ({
      ...initialState,
      updateSlippage:(slippage:number)=>set((state:SwapSlippageType)=>({
        ...state,
        slippage:slippage
      })),
      updateDeadline:(deadline:number)=>set((state:SwapSlippageType)=>({
        ...state,
        deadline:deadline
      })),
      clearStorage:()=>{
        localStorage.removeItem(STORAGE_KEY)
        set(initialState)
      }
    }),
    {
      name: STORAGE_KEY,
      version: VERSION,
      storage: createJSONStorage(() => localStorage),
    },
  ),
)

export default useSwapSlippageInfo