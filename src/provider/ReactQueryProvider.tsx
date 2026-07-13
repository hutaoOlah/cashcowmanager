import { queryClient } from "@/queryClient";
import {
  QueryClientProvider,
} from "@tanstack/react-query";

export default function ReactQueryProvider({children}:any){
  return <QueryClientProvider client={queryClient}>
    {children}
  </QueryClientProvider>
}