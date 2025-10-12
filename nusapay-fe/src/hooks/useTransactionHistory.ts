import { useState, useEffect, useCallback } from 'react'
import { transactionService, TransactionHistory } from '@/api/transactionService'
import { useTransactionContext } from '@/contexts/TransactionContext'

// Static mock data for demonstration
const mockTransactions: TransactionHistory[] = [
  {
    payrollId: 'payroll_001',
    txHash: '0x1234567890abcdef1234567890abcdef12345678',
    status: 'SUCCESS',
    timestamp: Math.floor(Date.now() / 1000) - 86400, // 1 day ago
    totalCryptoAmount: '500.00',
    totalFiatAmount: '8200000',
    totalRecipients: 5,
    employees: [
      'John Doe',
      'Jane Smith',
      'Bob Johnson',
      'Alice Brown',
      'Charlie Wilson'
    ],
    cryptoAmounts: ['100.00', '100.00', '100.00', '100.00', '100.00'],
    fiatAmounts: ['1640000', '1640000', '1640000', '1640000', '1640000'],
    currencies: ['IDR', 'IDR', 'IDR', 'IDR', 'IDR'],
    bankAccounts: ['BCA:1234567890', 'Mandiri:2345678901', 'BRI:3456789012', 'BNI:4567890123', 'CIMB:5678901234'],
    blockNumber: 12345678,
    gasUsed: '21000',
    gasPrice: '20000000000'
  },
  {
    payrollId: 'payroll_002',
    txHash: '0xabcdef1234567890abcdef1234567890abcdef12',
    status: 'SUCCESS',
    timestamp: Math.floor(Date.now() / 1000) - 172800, // 2 days ago
    totalCryptoAmount: '300.00',
    totalFiatAmount: '4920000',
    totalRecipients: 3,
    employees: [
      'David Lee',
      'Eva Garcia',
      'Frank Miller'
    ],
    cryptoAmounts: ['100.00', '100.00', '100.00'],
    fiatAmounts: ['1640000', '1640000', '1640000'],
    currencies: ['IDR', 'IDR', 'IDR'],
    bankAccounts: ['Permata:6789012345', 'Danamon:7890123456', 'Maybank:8901234567'],
    blockNumber: 12345679,
    gasUsed: '21000',
    gasPrice: '20000000000'
  },
  {
    payrollId: 'payroll_003',
    txHash: '0xfedcba0987654321fedcba0987654321fedcba09',
    status: 'PENDING',
    timestamp: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
    totalCryptoAmount: '200.00',
    totalFiatAmount: '3280000',
    totalRecipients: 2,
    employees: [
      'Grace Taylor',
      'Henry Davis'
    ],
    cryptoAmounts: ['100.00', '100.00'],
    fiatAmounts: ['1640000', '1640000'],
    currencies: ['IDR', 'IDR'],
    bankAccounts: ['OCBC:9012345678', 'UOB:0123456789'],
    blockNumber: 12345680,
    gasUsed: '21000',
    gasPrice: '20000000000'
  }
]

export function useTransactionHistory(publicKey?: string) {
  const isConnected = !!publicKey
  const address = publicKey
  const { setRefreshHistoryCallback } = useTransactionContext()
  const [transactions, setTransactions] = useState<TransactionHistory[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  const fetchTransactionHistory = useCallback(async (fromBlock?: number) => {
    if (!isConnected || !address) {
      setTransactions([])
      return
    }

    setLoading(true)
    setError(null)

    try {
      const history = await transactionService.getTransactionHistory(address, fromBlock)
      // If no real transactions, use mock data
      setTransactions(history.length > 0 ? history : mockTransactions)
      setLastUpdated(new Date())
    } catch (err) {
      console.error('Error fetching transaction history:', err)
      setError(err instanceof Error ? err.message : 'Failed to fetch transaction history')
      // On error, show mock data
      setTransactions(mockTransactions)
      setLastUpdated(new Date())
    } finally {
      setLoading(false)
    }
  }, [isConnected, address])

  const refreshHistory = useCallback(() => {
    fetchTransactionHistory()
  }, [fetchTransactionHistory])

  const getTransactionByHash = useCallback(async (txHash: string): Promise<TransactionHistory | null> => {
    try {
      return await transactionService.getTransactionByHash(txHash)
    } catch (err) {
      console.error('Error fetching transaction by hash:', err)
      return null
    }
  }, [])

  const getTransactionStatus = useCallback(async (txHash: string): Promise<'PENDING' | 'SUCCESS' | 'FAILED'> => {
    try {
      return await transactionService.getTransactionStatus(txHash)
    } catch (err) {
      console.error('Error getting transaction status:', err)
      return 'PENDING'
    }
  }, [])

  // Auto-refresh transaction status for pending transactions
  const refreshPendingTransactions = useCallback(async () => {
    const pendingTransactions = transactions.filter(tx => tx.status === 'PENDING')

    if (pendingTransactions.length === 0) return

    const updatedTransactions = [...transactions]
    let hasUpdates = false

    for (const tx of pendingTransactions) {
      const status = await getTransactionStatus(tx.txHash)
      if (status !== 'PENDING') {
        const index = updatedTransactions.findIndex(t => t.txHash === tx.txHash)
        if (index !== -1) {
          updatedTransactions[index] = { ...updatedTransactions[index], status }
          hasUpdates = true
        }
      }
    }

    if (hasUpdates) {
      setTransactions(updatedTransactions)
      setLastUpdated(new Date())
    }
  }, [transactions, getTransactionStatus])

  // Register refresh callback with context
  useEffect(() => {
    setRefreshHistoryCallback(() => refreshHistory)
  }, [refreshHistory, setRefreshHistoryCallback])

  // Initial fetch
  useEffect(() => {
    fetchTransactionHistory()
  }, [fetchTransactionHistory])

  // Auto-refresh pending transactions every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      refreshPendingTransactions()
    }, 30000)

    return () => clearInterval(interval)
  }, [refreshPendingTransactions])

  // Format transaction data for display
  const formatTransactionForDisplay = useCallback((tx: TransactionHistory) => {
    return {
      txId: tx.payrollId.slice(0, 8) + '...',
      employee: tx.employees.length > 0 ? `${tx.employees.length} employees` : 'No employees',
      companyName: 'NusaPay System',
      templateName: 'Batch Payroll',
      amountTransfer: tx.totalCryptoAmount,
      currency: 'USDC',
      localCurrency: tx.currencies.length > 0 ? tx.currencies[0] : 'IDR',
      status: tx.status,
      createdAt: new Date(tx.timestamp * 1000).toISOString(),
      bankAccountName: 'Batch Transfer',
      bankAccount: `${tx.totalRecipients} accounts`,
      txHash: tx.txHash,
      blockNumber: tx.blockNumber,
      gasUsed: tx.gasUsed,
      gasPrice: tx.gasPrice,
      // Additional details for expanded view
      employees: tx.employees,
      cryptoAmounts: tx.cryptoAmounts,
      fiatAmounts: tx.fiatAmounts,
      currencies: tx.currencies,
      bankAccounts: tx.bankAccounts
    }
  }, [])

  const formattedTransactions = transactions.map(formatTransactionForDisplay)

  return {
    transactions: formattedTransactions,
    rawTransactions: transactions,
    loading,
    error,
    lastUpdated,
    refreshHistory,
    getTransactionByHash,
    getTransactionStatus,
    refreshPendingTransactions
  }
}
