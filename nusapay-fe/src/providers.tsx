'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { TransactionProvider } from '@/contexts/TransactionContext'
import { WalletProvider } from '@/contexts/WalletContext'

const queryClient = new QueryClient()

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <WalletProvider>
        <TransactionProvider>
          {children}
        </TransactionProvider>
      </WalletProvider>
    </QueryClientProvider>
  )
}
