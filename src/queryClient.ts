import { QueryClient, QueryCache } from '@tanstack/react-query'

const queryCache = new QueryCache({
  onError: (error, query) => {
    if (error instanceof Error) console.error({ key: query.queryKey, error: error.message });
  },
});
export const queryClient = new QueryClient({
  queryCache,
  defaultOptions: {
    queries: {
      retry: 3,
      staleTime: 2 * 60 * 1000,
      gcTime: 5 * 60 * 1000,
      refetchOnWindowFocus: true,
    },
    mutations: {
      retry: 3,
    },
  },
})